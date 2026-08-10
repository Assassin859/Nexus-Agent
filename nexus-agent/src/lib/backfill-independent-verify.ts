import type { IndependentVerificationAction } from "./independent-aave-verify.js";
import {
  verifyAaveAfterExecution,
  type AaveSnapshot,
} from "./independent-aave-verify.js";
import { verifyTempoTxReceipt } from "./independent-tempo-verify.js";
import { verifyPayrollTransfer } from "./independent-payroll-verify.js";
import { verifyEvmTxReceipt } from "./independent-evm-verify.js";
import { DEMO_PAYROLL_RECIPIENTS } from "./demo-addresses.js";
import { TEMPO_CHAIN_ID, BASE_SEPOLIA_CHAIN_ID, BASE_MAINNET_CHAIN_ID, X402_PROOF_TX } from "./tier2-proofs.js";
import { getIndependentVerification } from "./independent-verify-utils.js";

export type ExecutionRowForVerify = {
  id: string;
  action: string;
  amount: number;
  status: string;
  txHash: string | null;
  userWallet: string;
  aiAnalysis: Record<string, unknown> | null;
};

const VALID_TX = /^0x[a-fA-F0-9]{64}$/;

export function isMinedExecutionRow(row: Pick<ExecutionRowForVerify, "status" | "txHash">): boolean {
  return (
    row.status === "success" &&
    typeof row.txHash === "string" &&
    VALID_TX.test(row.txHash) &&
    !row.txHash.includes("11111111")
  );
}

const AAVE_ACTIONS = new Set<IndependentVerificationAction>([
  "repay",
  "supply_collateral",
  "borrow",
  "withdraw",
]);

function isTempoRow(row: ExecutionRowForVerify): boolean {
  if (row.action === "tempo_transfer") return true;
  const chainId = row.aiAnalysis?.chainId;
  return chainId === TEMPO_CHAIN_ID || chainId === "42431";
}

function aaveBeforeFromAnalysis(
  aiAnalysis: Record<string, unknown> | null,
): AaveSnapshot | null {
  if (!aiAnalysis) return null;
  const before = aiAnalysis.aaveBefore as Partial<AaveSnapshot> | undefined;
  if (
    before &&
    typeof before.debtUSD === "number" &&
    typeof before.collateralUSD === "number"
  ) {
    return {
      healthFactor:
        typeof before.healthFactor === "number" ? before.healthFactor : null,
      debtUSD: before.debtUSD,
      collateralUSD: before.collateralUSD,
    };
  }
  const debtUSD = aiAnalysis.debtBeforeUSD ?? aiAnalysis.debtUSD;
  const collateralUSD = aiAnalysis.collateralBeforeUSD ?? aiAnalysis.collateralUSD;
  const healthFactor = aiAnalysis.healthFactor ?? aiAnalysis.hfBefore;
  if (typeof debtUSD === "number" && typeof collateralUSD === "number") {
    return {
      healthFactor: typeof healthFactor === "number" ? healthFactor : null,
      debtUSD,
      collateralUSD,
    };
  }
  return null;
}

function agenticWalletAddress(): string {
  return (
    process.env.AGENTIC_WALLET_ADDRESS ||
    process.env.NEXT_PUBLIC_WALLET_ADDRESS ||
    "0x89f97Cb35236a1d0190FB25B31C5C0fF4107Ec1b"
  );
}

function resolveChainId(row: ExecutionRowForVerify): number {
  const chainId = row.aiAnalysis?.chainId;
  if (chainId === BASE_MAINNET_CHAIN_ID || chainId === "8453") {
    return BASE_MAINNET_CHAIN_ID;
  }
  if (row.action === "marketplace_hf_read" || row.txHash === X402_PROOF_TX) {
    return BASE_MAINNET_CHAIN_ID;
  }
  if (chainId === TEMPO_CHAIN_ID || chainId === "42431") {
    return TEMPO_CHAIN_ID;
  }
  return BASE_SEPOLIA_CHAIN_ID;
}

export type BackfillVerifyResult =
  | { kind: "skipped"; reason: string }
  | { kind: "verified"; independentVerification: Record<string, unknown> };

/**
 * Independently verify one mined executions_log row. Returns verification payload to merge into aiAnalysis.
 */
export async function verifyExecutionRow(
  row: ExecutionRowForVerify,
  options: { force?: boolean; skipWait?: boolean } = {},
): Promise<BackfillVerifyResult> {
  const { force = false, skipWait = true } = options;

  if (!isMinedExecutionRow(row)) {
    return { kind: "skipped", reason: "not a mined success row" };
  }

  const txHash = row.txHash!;
  const existing = getIndependentVerification(row.aiAnalysis);

  if (existing && !force) {
    if (existing.verified === true) {
      return { kind: "skipped", reason: "already verified" };
    }
  }

  if (isTempoRow(row)) {
    const independentVerification = await verifyTempoTxReceipt(txHash);
    return { kind: "verified", independentVerification };
  }

  if (row.action === "payroll") {
    const independentVerification = await verifyPayrollTransfer({
      txHash,
      from: agenticWalletAddress(),
      to: DEMO_PAYROLL_RECIPIENTS[0].address,
      amountUSD: row.amount > 0 ? row.amount : 0.01,
    });
    return { kind: "verified", independentVerification };
  }

  if (AAVE_ACTIONS.has(row.action as IndependentVerificationAction)) {
    const action = row.action as IndependentVerificationAction;
    const before = aaveBeforeFromAnalysis(row.aiAnalysis);
    if (before && !skipWait) {
      const stateVerify = await verifyAaveAfterExecution({
        wallet: row.userWallet,
        action,
        before,
        poll: { status: "mined", txHash },
        waitMs: 0,
      });
      if (stateVerify) {
        return {
          kind: "verified",
          independentVerification: { ...stateVerify, method: "aave_state" },
        };
      }
    }
    const receiptVerify = await verifyEvmTxReceipt(txHash, undefined, resolveChainId(row));
    return { kind: "verified", independentVerification: receiptVerify };
  }

  const receiptVerify = await verifyEvmTxReceipt(
    txHash,
    undefined,
    resolveChainId(row),
  );
  return { kind: "verified", independentVerification: receiptVerify };
}
