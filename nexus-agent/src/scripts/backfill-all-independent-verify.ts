/**
 * Backfill independentVerification on all mined executions_log rows.
 *
 * Usage:
 *   pnpm --prefix nexus-agent run backfill:verify
 *   pnpm --prefix nexus-agent run backfill:verify -- --force
 */
import "../lib/env.js";
import { db } from "../db/client.js";
import { executionsLog } from "../db/schema.js";
import { eq, sql } from "drizzle-orm";
import {
  isMinedExecutionRow,
  verifyExecutionRow,
} from "../lib/backfill-independent-verify.js";

async function main() {
  const force = process.argv.includes("--force");
  console.log("Backfilling independentVerification on all mined executions_log rows");
  console.log(`  force=${force}\n`);

  const result = await db.execute(sql`
    SELECT id, action, amount, status, tx_hash, user_wallet, ai_analysis
    FROM executions_log
    WHERE status = 'success'
      AND tx_hash IS NOT NULL
      AND tx_hash ~ '^0x[a-fA-F0-9]{64}$'
      AND tx_hash NOT LIKE '%11111111%'
    ORDER BY timestamp DESC
  `);

  type DbRow = {
    id: string;
    action: string;
    amount: number;
    status: string;
    tx_hash: string;
    user_wallet: string;
    ai_analysis: Record<string, unknown> | null;
  };

  const rows = result.rows as DbRow[];
  let written = 0;
  let skipped = 0;
  let verifiedCount = 0;
  let mismatch = 0;

  for (const r of rows) {
    const row = {
      id: r.id,
      action: r.action,
      amount: r.amount,
      status: r.status,
      txHash: r.tx_hash,
      userWallet: r.user_wallet,
      aiAnalysis: r.ai_analysis,
    };

    if (!isMinedExecutionRow(row)) {
      skipped++;
      continue;
    }

    const outcome = await verifyExecutionRow(row, { force, skipWait: true });

    if (outcome.kind === "skipped") {
      console.log(`  • ${r.action} ${r.tx_hash.slice(0, 14)}… — ${outcome.reason}`);
      skipped++;
      continue;
    }

    await db
      .update(executionsLog)
      .set({
        aiAnalysis: {
          ...(r.ai_analysis ?? {}),
          independentVerification: outcome.independentVerification,
        },
      })
      .where(eq(executionsLog.id, r.id));

    const verified = outcome.independentVerification.verified === true;
    const method =
      (outcome.independentVerification as { method?: string }).method ??
      (outcome.independentVerification as { source?: string }).source ??
      "unknown";
    console.log(
      `  ${verified ? "✓" : "✗"} ${r.action} ${r.tx_hash.slice(0, 14)}… verified=${verified} method=${method}`,
    );
    if (verified) verifiedCount++;
    else mismatch++;
    written++;
  }

  const after = await db.execute(sql`
    SELECT count(*)::int AS total,
           count(*) FILTER (
             WHERE ai_analysis->'independentVerification'->>'verified' = 'true'
           )::int AS rpc_verified
    FROM executions_log
    WHERE status = 'success'
      AND tx_hash IS NOT NULL
      AND tx_hash ~ '^0x[a-fA-F0-9]{64}$'
      AND tx_hash NOT LIKE '%11111111%'
  `);

  const summary = after.rows[0] as { total: number; rpc_verified: number };
  console.log(`\nDone — wrote ${written}, skipped ${skipped}, verified ${verifiedCount}, mismatch ${mismatch}.`);
  console.log(`Coverage: ${summary.rpc_verified}/${summary.total} mined rows RPC verified.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
