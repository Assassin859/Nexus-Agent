import { JsonRpcProvider } from "ethers";
import { BASE_SEPOLIA_CHAIN_ID, BASE_MAINNET_CHAIN_ID } from "./tier2-proofs.js";

/** Resolve RPC URL for an EVM chain id used in independent verification. */
export function resolveEvmRpcUrl(chainId: number): string {
  if (chainId === BASE_MAINNET_CHAIN_ID) {
    return process.env.BASE_MAINNET_RPC_URL || "https://mainnet.base.org";
  }
  return process.env.ALCHEMY_RPC_URL || "https://sepolia.base.org";
}

export type EvmReceiptVerification = {
  verified: boolean;
  source: "direct_rpc";
  method: "receipt";
  chainId: number;
  blockNumber?: number;
  checkedAt: string;
  discrepancy?: string;
};

export function evaluateEvmReceipt(
  receipt: { status: number | null; blockNumber?: number } | null | undefined,
): Pick<EvmReceiptVerification, "verified" | "discrepancy" | "blockNumber"> {
  if (!receipt) {
    return { verified: false, discrepancy: "Transaction receipt not found on RPC" };
  }
  if (receipt.status === 1) {
    return { verified: true, blockNumber: receipt.blockNumber };
  }
  return { verified: false, discrepancy: "Transaction reverted on-chain" };
}

/** Confirm an EVM tx mined successfully via direct RPC (Base Sepolia by default). */
export async function verifyEvmTxReceipt(
  txHash: string,
  rpcUrl?: string,
  chainId: number = BASE_SEPOLIA_CHAIN_ID,
): Promise<EvmReceiptVerification> {
  const checkedAt = new Date().toISOString();
  const rpc = rpcUrl || resolveEvmRpcUrl(chainId);

  try {
    const provider = new JsonRpcProvider(rpc);
    const receipt = await provider.getTransactionReceipt(txHash);
    const result = evaluateEvmReceipt(receipt);
    return {
      ...result,
      source: "direct_rpc",
      method: "receipt",
      chainId,
      checkedAt,
    };
  } catch (err) {
    return {
      verified: false,
      source: "direct_rpc",
      method: "receipt",
      chainId,
      checkedAt,
      discrepancy: err instanceof Error ? err.message : "RPC receipt fetch failed",
    };
  }
}
