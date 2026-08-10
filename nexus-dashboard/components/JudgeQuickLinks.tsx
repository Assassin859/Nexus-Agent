"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const LINKS = [
  { href: "/resilience", label: "Resilience arc", desc: "Sim intercept → mined repay → RPC verify" },
  { href: "/feed", label: "On-chain proofs", desc: "37 mined · RPC verified badges" },
  { href: "/tempo", label: "Tempo proofs", desc: "4 Moderato attestation txs" },
  { href: "/workflows", label: "Workflows + x402", desc: "PayChain · DCA · marketplace" },
] as const;

export default function JudgeQuickLinks() {
  return (
    <div
      className="card"
      style={{
        padding: "14px 16px",
        borderLeft: "3px solid #818cf8",
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "#818cf8", marginBottom: 10 }}>
        Judge path — no wallet required
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 10,
        }}
      >
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            style={{
              textDecoration: "none",
              padding: "10px 12px",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border)",
              background: "rgba(99,102,241,0.06)",
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 800, color: "var(--text)", display: "flex", alignItems: "center", gap: 4 }}>
              {link.label}
              <ArrowUpRight size={12} color="#818cf8" />
            </span>
            <span style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.4 }}>{link.desc}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
