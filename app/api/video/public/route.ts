import client from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { ApiError } from "@/lib/api";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const PAGE_SIZE = 20;

  const userId = searchParams.get("userId");
  const cursorParam = searchParams.get("cursor");
  const cursor = cursorParam ? Number(cursorParam) : undefined;

  try {
    const videos = await client.video.findMany({
      where: { isPublic: true, ...(userId ? { userId } : {}) },
      orderBy: {
        id: "desc",
      },
      take: PAGE_SIZE + 1,
      include: { user: { select: { id: true, name: true } } },
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasNext = videos.length > PAGE_SIZE;

    const result = hasNext ? videos.slice(0, PAGE_SIZE) : videos;
    const nextCursor = hasNext ? result[result.length - 1].id : null;

    return NextResponse.json({ result, meta: { nextCursor } });
  } catch (error) {
    console.error(error);

    return ApiError("Internal server error", 500);
  }
}
