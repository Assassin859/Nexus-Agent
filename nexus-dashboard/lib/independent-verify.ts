export type IndependentVerificationRecord = {
  verified?: boolean;
  discrepancy?: string;
  method?: string;
  source?: string;
};

export function getIndependentVerification(
  aiAnalysis?: Record<string, unknown> | null,
): IndependentVerificationRecord | undefined {
  if (!aiAnalysis) return undefined;
  const iv = aiAnalysis.independentVerification;
  if (!iv || typeof iv !== "object") return undefined;
  return iv as IndependentVerificationRecord;
}

export function isRpcVerified(aiAnalysis?: Record<string, unknown> | null): boolean {
  return getIndependentVerification(aiAnalysis)?.verified === true;
}

export function rpcVerificationLabel(
  aiAnalysis?: Record<string, unknown> | null,
): string {
  const iv = getIndependentVerification(aiAnalysis);
  if (!iv) return "RPC verified";
  const ext = iv as IndependentVerificationRecord & { expectedAction?: string };
  if (iv.method === "aave_state" || ext.expectedAction) return "Aave RPC verified";
  if (iv.source === "tempo_rpc") return "Tempo RPC verified";
  if (iv.source === "base_sepolia_rpc") return "Payroll RPC verified";
  return "RPC verified";
}
