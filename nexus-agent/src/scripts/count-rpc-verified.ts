import "../lib/env.js";
import { db } from "../db/client.js";
import { sql } from "drizzle-orm";

type Row = {
  id: string;
  action: string;
  status: string;
  tx_hash: string;
  ai_analysis: Record<string, unknown> | null;
};

const result = await db.execute(sql`
  SELECT id, action, status, tx_hash, ai_analysis
  FROM executions_log
  WHERE status = 'success'
    AND tx_hash IS NOT NULL
    AND tx_hash ~ '^0x[a-fA-F0-9]{64}$'
    AND tx_hash NOT LIKE '%11111111%'
  ORDER BY timestamp DESC
`);

const rows = result.rows as Row[];

let verified = 0;
let mismatch = 0;
let noVerify = 0;

const byAction: Record<string, { mined: number; verified: number; mismatch: number; none: number }> = {};

for (const r of rows) {
  const action = r.action;
  if (!byAction[action]) {
    byAction[action] = { mined: 0, verified: 0, mismatch: 0, none: 0 };
  }
  byAction[action].mined++;

  const iv = r.ai_analysis?.independentVerification as { verified?: boolean } | undefined;
  if (iv?.verified === true) {
    verified++;
    byAction[action].verified++;
  } else if (iv?.verified === false) {
    mismatch++;
    byAction[action].mismatch++;
  } else {
    noVerify++;
    byAction[action].none++;
  }
}

console.log("=== MINED ON-CHAIN (success + valid tx_hash) ===");
console.log(`Total mined:                    ${rows.length}`);
console.log(`RPC verified (independent):     ${verified}`);
console.log(`Verification mismatch:          ${mismatch}`);
console.log(`No independentVerification:     ${noVerify}`);
console.log(`Coverage:                       ${rows.length ? ((verified / rows.length) * 100).toFixed(1) : 0}% verified of mined`);

console.log("\n=== BY ACTION ===");
for (const [action, stats] of Object.entries(byAction).sort((a, b) => b[1].mined - a[1].mined)) {
  console.log(
    `${action.padEnd(22)} mined=${stats.mined}  verified=${stats.verified}  mismatch=${stats.mismatch}  none=${stats.none}`,
  );
}

if (mismatch > 0) {
  console.log("\n=== MISMATCH ROWS ===");
  for (const r of rows) {
    const iv = r.ai_analysis?.independentVerification as { verified?: boolean; discrepancy?: string } | undefined;
    if (iv?.verified === false) {
      console.log(`  ${r.action} ${r.tx_hash.slice(0, 14)}… — ${iv.discrepancy ?? "unknown"}`);
    }
  }
}

process.exit(0);
