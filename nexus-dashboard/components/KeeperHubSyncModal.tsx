"use client";

import { useState } from "react";
import { Cpu, X, Shield, CheckCircle2, Key } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { proxyFetch } from "@/lib/agent-fetch";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  walletAddress: string;
  onKeySaved: (key: string) => void;
};

function ApiKeyForm({
  authToken,
  walletAddress,
  onKeySaved,
  onClose,
  khOAuthActive,
  khEmail,
}: {
  authToken: string | null;
  walletAddress: string;
  onKeySaved: (key: string) => void;
  onClose: () => void;
  khOAuthActive: boolean;
  khEmail: string | null;
}) {
  const [wfbKeyInput, setWfbKeyInput] = useState("");
  const [savingWfb, setSavingWfb] = useState(false);
  const [error, setError] = useState("");

  async function handleSaveWfbKey(e: React.FormEvent) {
    e.preventDefault();
    if (!wfbKeyInput.trim()) return;

    if (!authToken) {
      setError("Sign in with Ethereum first — then save your KeeperHub API key.");
      return;
    }

    setSavingWfb(true);
    setError("");
    try {
      const res = await proxyFetch(
        "/api/user/settings",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ walletAddress, keeperhubApiKey: wfbKeyInput.trim() }),
        },
        authToken,
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (typeof window !== "undefined" && walletAddress) {
          localStorage.setItem(`nexus_kh_key_${walletAddress.toLowerCase()}`, wfbKeyInput.trim());
        }
        onKeySaved(wfbKeyInput.trim());
        onClose();
      } else if (res.status === 401 || res.status === 403) {
        setError("Session expired or wallet mismatch — disconnect and Sign in with Ethereum again.");
      } else {
        setError(typeof data.error === "string" ? data.error : "Failed to save key.");
      }
    } catch {
      setError("Network error — agent unreachable. Try again in a moment.");
    } finally {
      setSavingWfb(false);
    }
  }

  return (
    <>
      {khOAuthActive && (
        <div
          style={{
            background: "rgba(245,158,11,0.08)",
            border: "1px solid rgba(245,158,11,0.25)",
            borderRadius: 10,
            padding: 12,
            fontSize: 12,
            color: "#fbbf24",
          }}
        >
          OAuth is active{khEmail ? ` (${khEmail})` : ""} — that is <strong>not</strong> the MCP API key.
          Paste your org <code>kh_…</code> key below for live execution.
        </div>
      )}

      {!authToken && (
        <div
          style={{
            background: "rgba(248,113,113,0.08)",
            border: "1px solid rgba(248,113,113,0.25)",
            borderRadius: 10,
            padding: 12,
            fontSize: 12,
            color: "#f87171",
          }}
        >
          Sign in with Ethereum in the sidebar before saving your API key.
        </div>
      )}

      <div
        style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid var(--border)",
          borderRadius: 10,
          padding: 14,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: "var(--text-2)" }}>
          <Shield size={14} color="#34d399" />
          <span>Key stored per-wallet in Postgres on Railway</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: "var(--text-2)" }}>
          <Shield size={14} color="#818cf8" />
          <span>Powers KeeperHub MCP create / execute / cancel</span>
        </div>
      </div>

      {error && <span style={{ fontSize: 12, color: "#f87171" }}>{error}</span>}

      <form onSubmit={handleSaveWfbKey} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text)" }}>
          KeeperHub API Key (<code style={{ color: "#818cf8" }}>kh_...</code>)
        </label>
        <input
          type="password"
          placeholder="kh_xxxxxxxxxxxxxxxxxxxxxxxx"
          value={wfbKeyInput}
          onChange={(e) => setWfbKeyInput(e.target.value)}
          style={{
            padding: "10px 14px",
            borderRadius: 8,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid var(--border)",
            color: "var(--text)",
            fontSize: 13,
            fontFamily: "monospace",
          }}
        />
        <button
          type="submit"
          disabled={savingWfb || !wfbKeyInput.trim()}
          className="btn btn-primary"
          style={{ fontSize: 13, padding: "11px 16px" }}
        >
          {savingWfb ? "Syncing..." : "Save & Sync KeeperHub Key"}
        </button>
      </form>
    </>
  );
}

export default function KeeperHubSyncModal({ isOpen, onClose, walletAddress, onKeySaved }: Props) {
  const { khSessionToken, khEmail, signOutKeeperHub, authToken } = useWallet();

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        className="card animate-in"
        style={{
          maxWidth: 460,
          width: "100%",
          background: "#0f172a",
          border: "1px solid rgba(99,102,241,0.3)",
          boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          position: "relative",
          padding: 28,
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
          }}
        >
          <X size={18} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: khSessionToken ? "rgba(52,211,153,0.15)" : "rgba(99,102,241,0.15)",
              border: `1px solid ${khSessionToken ? "rgba(52,211,153,0.3)" : "rgba(99,102,241,0.3)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: khSessionToken ? "#34d399" : "#818cf8",
            }}
          >
            {khSessionToken ? <CheckCircle2 size={22} /> : <Cpu size={22} />}
          </div>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "var(--text)" }}>
              {khSessionToken ? "KeeperHub OAuth + MCP Key" : "Connect KeeperHub MCP"}
            </h3>
            <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0, marginTop: 2 }}>
              OAuth optional — org API key (<code>kh_...</code>) required for execution
            </p>
          </div>
        </div>

        <ApiKeyForm
          authToken={authToken}
          walletAddress={walletAddress}
          onKeySaved={onKeySaved}
          onClose={onClose}
          khOAuthActive={Boolean(khSessionToken)}
          khEmail={khEmail}
        />

        {khSessionToken && (
          <button
            type="button"
            onClick={() => signOutKeeperHub()}
            className="btn"
            style={{
              background: "rgba(248,113,113,0.1)",
              border: "1px solid rgba(248,113,113,0.3)",
              color: "#f87171",
              fontSize: 12,
            }}
          >
            Sign out KeeperHub OAuth only
          </button>
        )}
      </div>
    </div>
  );
}
