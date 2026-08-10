# KeeperHub upstream contributions (UX / onboarding bounty)

> **Team:** NexusAgent (Agents Onchain, DoraHacks)  
> **Agent repo:** [github.com/Assassin859/Nexus-Agent](https://github.com/Assassin859/Nexus-Agent)  
> **Platform repo:** [github.com/KeeperHub/keeperhub](https://github.com/KeeperHub/keeperhub) (PRs below — **not** in the agent repo)  
> **Last updated:** 2026-08-11

These PRs were opened while building [NexusAgent](https://spirited-heart-production-b5c5.up.railway.app). They are **separate from the hackathon BUILD** (agent repo) but qualify for KeeperHub’s **builder feedback / onboarding improvement bounty** — link these URLs in your DoraHacks notes and Discord post.

Structured bug ranking and repro steps: [BUGS.md](../BUGS.md) (internal runbook; copy top items into submission if not public).

---

## Summary

| Status | Count | PRs |
|--------|-------|-----|
| **Merged** | 6 | #1896, #1898, #1916, #1917, #1918, #1920 |
| **Open** | 1 | #1915 |

---

## Merged

### [#1896](https://github.com/KeeperHub/keeperhub/pull/1896) — MCP aliases, catalog sync, agent tools *(merged Aug 9)*

- Deprecated `get_execution_*` aliases; MCP tool catalog as single source of truth
- New tools: `validate_cron`, `list_executions`, spending limits, notifications, **Tempo hold/release/cancel**
- Tempo Sign-and-Hold API; cold-start error hints
- OAuth/API-key can release holds; browser sessions still need MFA

**NexusAgent bugs addressed:** BUG-04, BUG-06, BUG-10, FRICTION-03 (MCP exposure)

---

### [#1898](https://github.com/KeeperHub/keeperhub/pull/1898) — Chain mismatch + public execution links *(merged Aug 9)*

- Human-readable chain slugs — marketplace bindings no longer false-positive `CHAIN_MISMATCH`
- Opt-in `/executions/[id]` share page via `shareExecutionStatus` (404 anon / 403 cross-org / redacted public view)

**NexusAgent bugs addressed:** BUG-03, FRICTION-09

---

### [#1916](https://github.com/KeeperHub/keeperhub/pull/1916) — Structured MCP simulate error *(merged Aug 10)*

- `simulate: true` on Solana returns machine-readable `simulation_unsupported_chain` JSON (split from #1897)

**NexusAgent bugs addressed:** FRICTION-10

---

### [#1917](https://github.com/KeeperHub/keeperhub/pull/1917) — Hackathon quickstart docs *(merged Aug 10)*

- OAuth vs API keys, rate limits, idempotency, EVM-only simulate callout
- Dropped unverified `upstream_cold_start` from docs

**NexusAgent bugs addressed:** DOC-02 (partial), BUG-02 (docs)

---

### [#1918](https://github.com/KeeperHub/keeperhub/pull/1918) — Auth `apiError` envelope *(merged Aug 10)*

- High-traffic auth routes on KEEP-489 envelope
- MFA client prefers legacy code; `oauth/token` RFC 6749 mapping
- One-shot cutover (no dual-emit)

**NexusAgent bugs addressed:** FRICTION-08, BUG-02 (partial)

---

### [#1920](https://github.com/KeeperHub/keeperhub/pull/1920) — Testnet getting-started chips *(merged Aug 10)*

- Sepolia / Base Sepolia Aave starters
- Testnet-ready badges when funded; hybrid chip completion
- Balance fetch gated on launcher visibility

**NexusAgent bugs addressed:** BUG-05

---

## Open

### [#1915](https://github.com/KeeperHub/keeperhub/pull/1915) — Pro-required badge on marketplace templates *(open)*

- **Pro / Featured** badge on marketplace template cards when notify or gated nodes require Pro plan
- Surfaces BUG-09 (free-tier templates 402 on notify at runtime) before users run workflows

---

## How to cite for bounty (copy-paste)

```
Upstream KeeperHub UX/MCP PRs (KeeperHub/keeperhub — not in agent repo):
Merged: #1896 #1898 #1916 #1917 #1918 #1920
Open: #1915
Agent build: https://github.com/Assassin859/Nexus-Agent
Live demo: https://spirited-heart-production-b5c5.up.railway.app
Full list: docs/UPSTREAM_CONTRIBUTIONS.md
```

Discord paste: [DISCORD_UPSTREAM_PRS.md](DISCORD_UPSTREAM_PRS.md)

---

## Bounty vs main prize

| Track | What to submit | Where |
|-------|----------------|-------|
| **Main Agents Onchain prize** | NexusAgent BUILD only | DoraHacks project link → Nexus-Agent repo + demo |
| **Onboarding / builder feedback bounty** | PR links above + structured friction (`BUGS.md` top ranks) | Same BUILD “notes” field + Discord tag to KeeperHub |

You do **not** need to merge PR code into the Nexus-Agent repo. Judges and KeeperHub team verify PRs on `KeeperHub/keeperhub` directly.
