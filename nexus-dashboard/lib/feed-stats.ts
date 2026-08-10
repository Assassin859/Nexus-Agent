import { isRpcVerified } from "@/lib/independent-verify";

export type FeedStatsPayload = {
  totalRows: number;
  feedLimit: number;
  matrixBucketsAllTime: Record<string, number>;
  successfulExecutionsAllTime: number;
  minedExecutionsAllTime: number;
  rpcVerifiedExecutionsAllTime?: number;
  simulationInterceptAllTime?: number;
};

type FeedRow = {
  txHash?: string;
  aiAnalysis?: Record<string, unknown>;
};

export function enrichFeedStats(raw: Record<string, unknown>): FeedStatsPayload {
  const byStatus = (raw.byStatus as Record<string, number> | undefined) ?? {};

  return {
    totalRows: Number(raw.totalRows ?? 0),
    feedLimit: Number(raw.feedLimit ?? 200),
    matrixBucketsAllTime: (raw.matrixBucketsAllTime as Record<string, number>) ?? {},
    successfulExecutionsAllTime: Number(raw.successfulExecutionsAllTime ?? 0),
    minedExecutionsAllTime: Number(raw.minedExecutionsAllTime ?? 0),
    rpcVerifiedExecutionsAllTime:
      raw.rpcVerifiedExecutionsAllTime != null ? Number(raw.rpcVerifiedExecutionsAllTime) : undefined,
    simulationInterceptAllTime:
      raw.simulationInterceptAllTime != null
        ? Number(raw.simulationInterceptAllTime)
        : byStatus.reverted_simulation ?? 0,
  };
}

export function countRpcVerifiedInFeed(items: FeedRow[]): number {
  return items.filter(
    (i) => i.txHash?.startsWith("0x") && (i.txHash?.length ?? 0) === 66 && isRpcVerified(i.aiAnalysis),
  ).length;
}

export function parseFeedItems(data: unknown): FeedRow[] {
  if (Array.isArray(data)) return data as FeedRow[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.items)) return obj.items as FeedRow[];
    if (Array.isArray(obj.feed)) return obj.feed as FeedRow[];
    if (Array.isArray(obj.logs)) return obj.logs as FeedRow[];
  }
  return [];
}
