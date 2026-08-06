import client from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { ApiError } from "@/lib/api";
import { ExploreQuerySchema } from "@/features/video/types/video";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const PAGE_SIZE = 20;

  // 필터는 경계에서 검증 — 어긋나면 전체 목록으로 폴백(주소창 장난에 500을 주지 않는다)
  const parsed = ExploreQuerySchema.safeParse(Object.fromEntries(searchParams));
  const { curatorId, title } = parsed.success ? parsed.data : {};

  const cursorParam = searchParams.get("cursor");
  const cursor = cursorParam ? Number(cursorParam) : undefined;

  try {
    const videos = await client.video.findMany({
      where: {
        isPublic: true,
        ...(curatorId ? { userId: curatorId } : {}),
        ...(title ? { name: { contains: title, mode: "insensitive" } } : {}),
      },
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
