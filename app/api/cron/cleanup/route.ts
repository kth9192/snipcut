import client from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { ApiError } from "@/lib/api";
import { isAuthorizedCron } from "@/lib/cron-help";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const INACTIVE_DAYS = 30;

export async function GET(req: NextRequest) {
  if (
    !isAuthorizedCron(req.headers.get("authorization"), process.env.CRON_SECRET)
  ) {
    return ApiError("unauthorized", 401);
  }

  //한달
  const cutoff = new Date(Date.now() - INACTIVE_DAYS * 24 * 60 * 60 * 1000);

  const { count } = await client.user.deleteMany({
    where: {
      isAnonymous: true,
      videos: { none: { isPublic: true } },
      sessions: { none: { updatedAt: { gte: cutoff } } },
    },
  });

  return NextResponse.json({ deleted: count, cutoff: cutoff.toISOString() });
}
