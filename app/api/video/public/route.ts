import {
  ExploreQuery,
  ExploreQuerySchema,
  PublicClip,
} from "@/features/video/types/video";
import { ApiError, ApiListResponse } from "@/lib/api";
import { auth } from "@/lib/auth";
import client from "@/lib/db";
import {
  cursorArgs,
  paginate,
  readCursor,
  scopedCursor,
} from "@/lib/pagination";
import { Prisma } from "@prisma/client";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  // 스키마의 필드마다 catch가 있어 던지지 않는다 — 어긋난 필드만 기본값으로 떨어진다
  // (주소창 장난이나 빈 검색어 `?title=`에 500을 주지 않고, curatorId도 풀리지 않는다)
  const { curatorId, title, sort } = ExploreQuerySchema.parse(
    Object.fromEntries(searchParams),
  );

  const sessionInfo = await auth.api.getSession({ headers: await headers() });
  const viewerId = sessionInfo?.user.id;

  const axis: Record<
    ExploreQuery["sort"],
    Prisma.VideoOrderByWithRelationInput[]
  > = {
    latest: [{ createAt: "desc" }],
    oldest: [{ createAt: "asc" }],
    popular: [{ likeCount: "desc" }, { createAt: "desc" }],
  };

  const where: Prisma.VideoWhereInput = {
    isPublic: true,
    ...(curatorId ? { userId: curatorId } : {}),
    ...(title ? { name: { contains: title, mode: "insensitive" } } : {}),
  };

  try {
    const cursor = await scopedCursor(readCursor(searchParams), (id) =>
      client.video.findFirst({
        where: {
          ...where,
          id,
        },
        select: {
          id: true,
        },
      }),
    );

    if (cursor === null)
      return NextResponse.json<ApiListResponse<PublicClip[]>>({
        result: [],
        meta: { nextCursor: null },
      });

    const videos = await client.video.findMany({
      where,
      orderBy: [
        ...axis[sort],
        {
          id: "desc",
        },
      ],

      include: {
        user: { select: { id: true, name: true } },
        // 비로그인이면 조인 자체를 건너뛴다 → 결과에 likes 키가 아예 없다(아래 주의)
        likes: viewerId
          ? { where: { userId: viewerId }, select: { id: true } }
          : false,
        bookmarks: viewerId
          ? { where: { userId: viewerId }, select: { id: true } }
          : false,
      },
      ...cursorArgs(cursor),
    });

    const { page, nextCursor } = paginate(videos);

    // likes는 조회 재료일 뿐이라 경계에서 isLiked로 접는다 — 내부 PK를 밖으로 흘리지
    // 않고, 클라이언트는 뒤집을 수 있는 boolean만 받는다(낙관적 갱신이 이걸 요구한다).
    // 비로그인이면 likes가 undefined이므로 옵셔널 접근이 필수다.
    const result = page.map(({ likes, bookmarks, ...rest }) => ({
      ...rest,
      isLiked: Boolean(likes?.length),
      isBookmarked: Boolean(bookmarks?.length),
    }));

    return NextResponse.json<ApiListResponse<PublicClip[]>>({
      result,
      meta: { nextCursor },
    });
  } catch (error) {
    console.error(error);

    return ApiError("Internal server error", 500);
  }
}
