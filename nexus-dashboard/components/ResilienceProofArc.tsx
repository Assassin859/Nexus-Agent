"use client";

import Link from "next/link";
import { ExternalLink, ShieldX, CheckCircle2, ShieldCheck } from "lucide-react";
import { getTxExplorerUrl } from "@/lib/tx-explorer";
import { isRpcVerified } from "@/lib/independent-verify";

type LogItem = {
  action: string;
  amount: number;
  status: string;
  txHash?: string;
  reason?: string;
  aiAnalysis?: Record<string, unknown>;
};

type Props = {
  items: LogItem[];
  loading?: boolean;
  simulationInterceptAllTime?: number;
  rpcVerifiedAllTime?: number;
  minedAllTime?: number;
};

export default function ResilienceProofArc({
  items,
  loading = false,
  simulationInterceptAllTime,
  rpcVerifiedAllTime,
  minedAllTime,
}: Props) {
  const simBlock = items.find(
    (i) => i.status === "reverted_simulation" && (i.action === "repay" || i.action.includes("repay")),
  ) ?? items.find((i) => i.status === "reverted_simulation");

  const minedRepay = items.find(
    (i) => i.status === "success" && i.action === "repay" && i.txHash?.startsWith("0x") && (i.txHash?.length ?? 0) === 66,
  );

  const simCount = simulationInterceptAllTime ?? items.filter((i) => i.status === "reverted_simulation").length;
  const verified = isRpcVerified(minedRepay?.aiAnalysis);

  const steps = [
    {
      n: 1,
      title: "Pre-flight intercept",
      icon: ShieldX,
      color: "#fb7185",
      border: "rgba(244,63,94,0.35)",
      bg: "rgba(244,63,94,0.08)",
      body: simBlock
        ? `Simulation blocked ${simBlock.action.replace(/_/g, " ")} before broadcast — 0 gas wasted.`
        : simCount > 0
          ? `${simCount} simulation intercept(s) logged all-time — unsafe txs never broadcast.`
          : "Waiting for a recorded simulation intercept in the feed.",
      meta: simBlock?.reason?.slice(0, 120) ?? (simCount > 0 ? `${simCount} all-time intercepts` : "No intercept in current feed window"),
      link: null as { href: string; label: string } | null,
    },
    {
      n: 2,
      title: "Mined on-chain",
      icon: CheckCircle2,
      color: "#34d399",
      border: "rgba(52,211,153,0.35)",
      bg: "rgba(52,211,153,0.08)",
      body: minedRepay
        ? `Guardian repay $${minedRepay.amount} USDC executed via KeeperHub MCP on Base Sepolia.`
        : minedAllTime
          ? `${minedAllTime} mined proofs all-time — open Feed → On-chain proofs for full list.`
          : "No mined repay in current feed window.",
      meta: minedRepay?.txHash
        ? `${minedRepay.txHash.slice(0, 10)}…${minedRepay.txHash.slice(-8)}`
        : "See Guardian repay table below",
      link: minedRepay?.txHash
        ? { href: getTxExplorerUrl(minedRepay.txHash, minedRepay.aiAnalysis).url, label: "BaseScan" }
        : null,
    },
    {
      n: 3,
      title: "Independent RPC verify",
      icon: ShieldCheck,
      color: "#818cf8",
      border: "rgba(99,102,241,0.35)",
      bg: "rgba(99,102,241,0.08)",
      body: verified
        ? "Direct Aave RPC read after execution — we do not trust KeeperHub status alone."
        : rpcVerifiedAllTime != null && minedAllTime != null && rpcVerifiedAllTime > 0
          ? `${rpcVerifiedAllTime}/${minedAllTime} mined txs independently verified (receipt or Aave state).`
          : "Verification stored in ai_analysis.independentVerification on Feed cards.",
      meta: verified ? "Aave RPC verified on this repay" : "Run backfill:verify for full coverage",
      link: { href: "/feed", label: "Open Feed" },
    },
  ];

  return (
    <div className="card" style={{ borderLeft: "3px solid #818cf8", padding: 20 }}>
      <div style={{ marginBottom: 16 }}>
        <h2
          style={{
            fontFamily: "var(--font-space-grotesk), sans-serif",
            fontSize: 17,
            fontWeight: 800,
            color: "var(--text)",
            margin: 0,
          }}
        >
          Guardian resilience arc — judge path
        </h2>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8, lineHeight: 1.55, maxWidth: 720 }}>
          Deliberate proof story: unsafe path blocked in simulation, safe path mined on-chain, then independently
          verified on RPC. Logs that only show successes are not evidence of governance — we show the intercept too.
        </p>
      </div>

      {loading ? (
        <div style={{ color: "var(--text-muted)", fontSize: 13, padding: 12 }}>Loading proof arc…</div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
          }}
        >
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.n}
                style={{
                  border: `1px solid ${step.border}`,
                  background: step.bg,
                  borderRadius: "var(--radius-md)",
                  padding: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      background: "rgba(0,0,0,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      fontWeight: 800,
                      color: step.color,
                    }}
                  >
                    {step.n}
                  </span>
                  <Icon size={16} color={step.color} />
                  <span style={{ fontSize: 13, fontWeight: 800, color: "var(--text)" }}>{step.title}</span>
                </div>
                <p style={{ fontSize: 12, color: "var(--text-2)", margin: 0, lineHeight: 1.5 }}>{step.body}</p>
                <div
                  style={{
                    fontSize: 10,
                    fontFamily: "ui-monospace, monospace",
                    color: "var(--text-muted)",
                    lineHeight: 1.45,
                  }}
                >
                  {step.meta}
                </div>
                {step.link && (
                  step.link.href.startsWith("/") ? (
                    <Link
                      href={step.link.href}
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#818cf8",
                        textDecoration: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      {step.link.label} →
                    </Link>
                  ) : (
                    <a
                      href={step.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#34d399",
                        textDecoration: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      {step.link.label} <ExternalLink size={11} />
                    </a>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
