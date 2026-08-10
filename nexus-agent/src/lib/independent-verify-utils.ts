/** Shared helpers for independentVerification on executions_log rows. */

export type IndependentVerificationRecord = {
  verified?: boolean;
  discrepancy?: string;
  method?: string;
  source?: string;
  expectedAction?: string;
};

export function getIndependentVerification(
  aiAnalysis: unknown,
): IndependentVerificationRecord | undefined {
  if (!aiAnalysis || typeof aiAnalysis !== "object") return undefined;
  const iv = (aiAnalysis as Record<string, unknown>).independentVerification;
  if (!iv || typeof iv !== "object") return undefined;
  return iv as IndependentVerificationRecord;
}

export function isRpcVerified(aiAnalysis: unknown): boolean {
  return getIndependentVerification(aiAnalysis)?.verified === true;
}

export function hasIndependentVerification(aiAnalysis: unknown): boolean {
  return getIndependentVerification(aiAnalysis) != null;
}
