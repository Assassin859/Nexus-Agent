import "../lib/env.js";
import { db } from "../db/client.js";
import { userSettings } from "../db/schema.js";

const rows = await db.select().from(userSettings);
for (const r of rows) {
  const k = r.keeperhubApiKey;
  console.log({
    wallet: r.userWallet,
    hasKey: Boolean(k),
    masked: k ? `${k.slice(0, 6)}...${k.slice(-4)}` : null,
    len: k?.length ?? 0,
    updatedAt: r.updatedAt,
  });
}
process.exit(0);
