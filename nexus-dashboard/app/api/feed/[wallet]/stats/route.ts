import { NextRequest, NextResponse } from "next/server";
import {
  countRpcVerifiedInFeed,
  enrichFeedStats,
  parseFeedItems,
} from "@/lib/feed-stats";

export async function GET(
  req: NextRequest,
  { params }: { params: { wallet: string } },
) {
  try {
    const agentUrl = process.env.NEXT_PUBLIC_AGENT_URL || "http://localhost:3001";
    const authHeader = req.headers.get("authorization");
    const fetchHeaders: HeadersInit = {};
    if (authHeader) fetchHeaders.Authorization = authHeader;

    const res = await fetch(`${agentUrl}/api/feed/${params.wallet}/stats`, {
      headers: fetchHeaders,
    });

    if (res.status === 401) {
      return NextResponse.json({ error: "Unauthorized: Sign in required" }, { status: 401 });
    }

    if (res.status === 403) {
      return NextResponse.json({ error: "Forbidden: wallet scope mismatch" }, { status: 403 });
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data.error || `Agent returned ${res.status}` },
        { status: res.status },
      );
    }

    const stats = enrichFeedStats(data);

    if (stats.rpcVerifiedExecutionsAllTime == null && stats.minedExecutionsAllTime > 0) {
      const minedRes = await fetch(`${agentUrl}/api/feed/${params.wallet}?mined=true`, {
        headers: fetchHeaders,
      });
      if (minedRes.ok) {
        const minedData = await minedRes.json().catch(() => []);
        stats.rpcVerifiedExecutionsAllTime = countRpcVerifiedInFeed(parseFeedItems(minedData));
      }
    }

    return NextResponse.json(stats);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch feed stats" },
      { status: 503 },
    );
  }
}
