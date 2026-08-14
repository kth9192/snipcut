import client from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { ApiError } from "@/lib/api";
import { ExploreQuerySchema } from "@/features/video/types/video";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const PAGE_SIZE = 20;

  // 필터는 경계에서 검증 — 어긋나면 전체 목록으로 폴백(주소창 장난에 500을 주지 않는다)
  const parsed = ExploreQuerySchema.safeParse(Object.fromEntries(searchParams));
  const { curatorId, title } = parsed.success ? parsed.data : {};

  const cursorParam = searchParams.get("cursor");
  const cursor = cursorParam ? Number(cursorParam) : undefined;
  const sessionInfo = await auth.api.getSession({ headers: await headers() });
  const viewerId = sessionInfo?.user.id;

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
      include: {
        user: { select: { id: true, name: true } },
        // 비로그인이면 조인 자체를 건너뛴다 → 결과에 likes 키가 아예 없다(아래 주의)
        likes: viewerId
          ? { where: { userId: viewerId }, select: { id: true } }
          : false,
      },
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasNext = videos.length > PAGE_SIZE;
    const page = hasNext ? videos.slice(0, PAGE_SIZE) : videos;

    // likes는 조회 재료일 뿐이라 경계에서 isLiked로 접는다 — 내부 PK를 밖으로 흘리지
    // 않고, 클라이언트는 뒤집을 수 있는 boolean만 받는다(낙관적 갱신이 이걸 요구한다).
    // 비로그인이면 likes가 undefined이므로 옵셔널 접근이 필수다.
    const result = page.map(({ likes, ...rest }) => ({
      ...rest,
      isLiked: Boolean(likes?.length),
    }));
    const nextCursor = hasNext ? result[result.length - 1].id : null;

    return NextResponse.json({ result, meta: { nextCursor } });
  } catch (error) {
    console.error(error);

    return ApiError("Internal server error", 500);
  }
}
