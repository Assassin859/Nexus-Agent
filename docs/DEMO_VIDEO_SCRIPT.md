# NexusAgent — Presentation Scripts

> **Last updated:** 2026-08-06  
> **Dashboard:** https://spirited-heart-production-b5c5.up.railway.app  
> **Monitored wallet:** `0x89f97Cb35236a1d0190FB25B31C5C0fF4107Ec1b`  
> **Agentic MPC wallet:** `0xc63a364f8bbaa6be263f577762e7c180a68b9fac`

Two formats:

| Format | Time | Goal |
|--------|------|------|
| **Live judge panel** | **5 minutes hard limit** | Prove it's live, trustworthy, and differentiated — no MetaMask required |
| **Demo video (DoraHacks upload)** | **No limit** | Full walkthrough: proof depth + signed-in Aave + chat + multi-chain |

---

# PART 1 — Live judge panel (5 minutes)

**Rules:** Incognito browser. **Do not sign in** unless a judge explicitly asks for a live write. No Borrow in dual-wallet. Rehearse to **4:30** — leave 30s for a judge question or a stutter.

## One-line opener (10s)

"NexusAgent is an autonomous DeFi Guardian on KeeperHub — it pre-flight simulates every transaction, executes via MCP, and **independently re-verifies Aave on-chain** after every repay. Thirty-five mined proofs, live on Railway."

## Minute-by-minute run sheet

| Time | Screen | Do | Say |
|------|--------|-----|-----|
| **0:00–0:40** | Portfolio (no sign-in) | Point at HF, debt, collateral | "Public preview — no wallet needed. Live Aave V3 read on Base Sepolia for our demo wallet. Guardian, PayChain, DCA, and Yield run on agent cron via KeeperHub MCP." |
| **0:40–1:30** | Feed → **On-chain proofs** ON | Click one **repay** row → **RPC verified** badge → BaseScan | "Thirty-five mined transactions — not simulations. Each repay goes through triggered → simulated → broadcast → mined. We don't trust KeeperHub's status word alone — we RPC-verify Aave debt and HF after execution." |
| **1:30–2:00** | Feed → **Yield Rotate** tile | Filter → click rotate row | "Three mined Aave-to-Compound rotates. Dual-wallet architecture: agentic MPC signs, monitored wallet owns the position." |
| **2:00–2:50** | Resilience | Matrix → simulation intercept card → success repay row | "This is the resilience story. Simulation intercept — zero gas. Then real repays as health factor recovered. Multi-candidate Reasoning Harness picks the best action, not a single LLM guess." |
| **2:50–3:20** | Chat (read-only) | Type: *What is my health factor?* | "Natural language to native tools — live chain read, no calldata in the chat. Signed-in users get payroll, DCA, Guardian registration, and manual Aave supply/repay." |
| **3:20–3:50** | /tempo | Scroll 4 explorer links | "Multi-chain: four Tempo Moderato attestation txs — public Tempo Explorer links." |
| **3:50–4:20** | Workflows → Integrations | x402 **Paid call verified** + BaseScan | "We're a KeeperHub marketplace **publisher** — listing `nexus-guardian-hf-read` — plus a paid x402 consumption proof on Base mainnet." |
| **4:20–4:30** | README or repo (optional tab) | — | "One-twenty-eight harness tests, production smoke on Railway. Happy to dig into harness ontology or dual-wallet design in Q&A." |

## If a judge asks for a live write (~30–60s)

Only if time remains and you're signed in with `kh_…` key ready:

1. Portfolio → **Aave Position Controls** → **Supply** → $25 → **Preview** (don't need to confirm on panel unless they insist)
2. Say: "Preview runs on-chain simulation first. Supply works in dual-wallet via onBehalfOf; borrow needs credit delegation — we block that cleanly."

**Do not live-demo:** Borrow, Withdraw, PayChain scheduling (too many steps).

## Judge Q&A cheat sheet

| Question | Answer |
|----------|--------|
| "Is this localhost?" | Live Railway — dashboard + agent URLs in README. |
| "How do you know repays worked?" | Independent RPC read after execution; `RPC verified` on Feed. |
| "Dual-wallet?" | MetaMask = monitored position; KeeperHub MPC = signer. Repay/supply use onBehalfOf. Yield cron skips withdraw cross-wallet by design. |
| "vs other agents?" | [docs/COMPETITIVE_POSITION.md](COMPETITIVE_POSITION.md) — harness + mined proofs + publisher + Tempo. |
| "LLM safety?" | Simulation intercept + harness ranks candidates + safety floor on HF. |

## Live panel pre-flight (day-of)

```powershell
# Incognito: https://spirited-heart-production-b5c5.up.railway.app
# Tabs pre-opened: Portfolio | Feed (on-chain proofs) | Resilience | Chat | /tempo | Workflows
```

- [ ] Feed shows mined rows (refresh once)  
- [ ] Resilience Yield Rotate tile > 0  
- [ ] Chat works without sign-in  
- [ ] MetaMask + `kh_…` in pocket **only if** judge asks for live write  

---

# PART 2 — Demo video (no time limit)

Record at your pace. Suggested **8–12 minutes** total; add chapters in YouTube/DoraHacks upload.

## Chapter 1 — Hook (0:00–0:45)

**[Resilience → simulation card]**

"Most agent demos trust their execution layer. NexusAgent doesn't. Every risky call is simulated before broadcast — failures log here with zero gas."

**[Feed → repay → RPC verified → BaseScan]**

"When something mines, we independently re-read Aave on-chain. That's the moat."

## Chapter 2 — Public judge path (0:45–3:30)

Follow **Script B** below (Portfolio → Feed → Resilience → Chat read-only). No sign-in.

## Chapter 3 — Architecture & dual-wallet (3:30–5:00)

**[Portfolio dual-wallet context or README diagram]**

"Monitored wallet holds the Aave position. Agentic MPC wallet signs via KeeperHub. Supply and repay use onBehalfOf — they work cross-wallet. Borrow needs credit delegation; withdraw is agentic supply only. We document this honestly."

**[Workflows → dual-wallet banner]**

"PayChain payroll debits the agentic wallet — banner explains the split."

## Chapter 4 — Signed-in Aave controls (5:00–7:00)

**[SIWE → KeeperHub Sync `kh_…`]**

"MCP writes need the org API key, not OAuth alone."

**[Aave Position Controls → Supply $25 → Preview]**

"Preview: HF before/after, agentic USDC balance, on-chain simulation. Confirm submits KeeperHub workflow — approve if needed, then supply."

Optional live confirm if you want a new Feed row on video.

**[Borrow tab — Preview blocked]**

"In dual-wallet, borrow is blocked until credit delegation — clean message, no raw RPC dump. Supply and repay are the demo actions."

## Chapter 5 — Chat & triggers (7:00–8:30)

- *Supply 50 USDC to Aave* → preview → *confirm*  
- *What are my workflows?*  
- *Trigger guardian now* → explain hold when HF is healthy  
- Feed refresh → newest row

## Chapter 6 — Multi-chain & marketplace (8:30–10:00)

- /tempo — 4 proofs  
- Workflows Integrations — x402 mainnet  
- Marketplace slug `nexus-guardian-hf-read`

## Chapter 7 — Close (10:00–10:30)

"Thirty-five mined Base Sepolia proofs, Reasoning Harness, independent RPC verification, manual Aave controls, KeeperHub MCP publisher, Tempo + x402. Live on Railway. Repo link in description."

---

## Script B — Public path narration (for video Ch. 2)

| Time | Screen | Narration |
|------|--------|-----------|
| 0:00 | Portfolio (no sign-in) | "NexusAgent monitors a live Aave V3 position on Base Sepolia. Judges can open the dashboard without MetaMask — public preview shows real health factor, debt, and collateral." |
| 0:20 | Workflows summary on Portfolio | "Active PayChain, DCA, Guardian, and Yield workflows registered through KeeperHub MCP." |
| 0:35 | Feed — On-chain proofs | "Thirty-seven mined transactions. Each row links to BaseScan or Tempo Explorer — RPC verified badges on every row." |
| 0:50 | Guardian repay row | "Full pipeline plus RPC verified badge after independent Aave read." |
| 1:05 | Yield Rotate filter | "Three mined Aave-to-Compound rotates." |
| 1:20 | Resilience matrix | "Buckets holds, partial repays, full repays, simulation blocks." |
| 1:35 | Simulation intercept | "Harness caught a bad repay before broadcast — zero gas." |
| 1:50 | Success arc | "Then repays as HF recovered." |
| 2:05 | Chat read-only | *What is my health factor?* — "NL to live chain read." |
| 2:20 | /tempo | "Four Tempo Moderato attestations." |
| 2:35 | Workflows Integrations | "Marketplace publisher + x402 mainnet proof." |

---

## Script A — 30 second elevator (trailer / intro clip)

**[Resilience]** → "Pre-flight simulation — zero gas on failure."  
**[Feed RPC verified]** → "Independent Aave RPC verify after every repay."  
**[BaseScan]** → "Thirty-five mined proofs. Live on Railway."

---

## Chat prompts cheat sheet

**Read-only (panel + video):**
- What is my health factor?
- Show my recent transactions
- What are my Tempo proofs?
- List my workflows

**Signed-in video only (`kh_…`):**
- Supply 50 USDC to Aave → confirm
- Repay 25 USDC on Aave → confirm
- Register guardian monitor
- Trigger guardian now

**Avoid live:**
- Borrow (dual-wallet)
- Withdraw (unless agentic has supply)

---

## Pre-recording checklist

```powershell
pnpm --prefix nexus-agent run verify          # expect 128 passed
pnpm --prefix nexus-agent run build
pnpm --prefix nexus-dashboard exec tsc --noEmit
$env:AGENT_URL="https://nexus-agent-production-7783.up.railway.app"
$env:DASHBOARD_URL="https://spirited-heart-production-b5c5.up.railway.app"
pnpm --prefix nexus-agent run smoke:tier2
pnpm --prefix nexus-agent run smoke:live-triggers
```

---

## DoraHacks summary blurb

NexusAgent is an autonomous DeFi Guardian on KeeperHub MCP: multi-candidate Reasoning Harness, pre-flight simulation, independent Aave RPC verification, 37 mined Base Sepolia proofs (37/37 RPC verified), manual Aave supply/repay via UI and chat, Tempo Moderato + mainnet x402. Live on Railway.
