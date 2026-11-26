import {
  PublicClip,
  PublicClipSchema,
  SavedListQuery,
  SavedListQuerySchema,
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
  const sessionInfo = await auth.api.getSession({ headers: await headers() });

  if (!sessionInfo || !sessionInfo.user)
    return ApiError("session not exist", 401);

  const userId = sessionInfo.user.id;

  const { title, sort } = SavedListQuerySchema.parse(
    Object.fromEntries(req.nextUrl.searchParams),
  );

  const axis: Record<
    SavedListQuery["sort"],
    Prisma.LikeOrderByWithRelationInput[]
  > = {
    latest: [{ id: "desc" }],
    oldest: [{ id: "asc" }],
    name: [{ video: { name: "asc" } }, { id: "desc" }],
  };

  const where: Prisma.LikeWhereInput = {
    userId,
    video: {
      isPublic: true,
      ...(title
        ? {
            name: { contains: title, mode: "insensitive" as const },
          }
        : {}),
    },
  };

  try {
    const cursor = await scopedCursor(
      readCursor(req.nextUrl.searchParams),
      (id) =>
        client.like.findFirst({
          where: {
            ...where,
            id,
          },
          select: { id: true },
        }),
    );

    if (cursor === null)
      return NextResponse.json<ApiListResponse<PublicClip[]>>({
        result: [],
        meta: { nextCursor: null },
      });

    // ⚠️ `bookmarked` 라우트와 달리 **`likes` 조인이 없다** — 여기 나오는 행은
    // 전부 내가 누른 좋아요라 `isLiked`가 상수 `true`다. 담아둔 클립을 좋아했는지
    // 알 수 없는 북마크 쪽과 사정이 다르다. 나란히 놓고 「빠뜨렸나」로 읽지 말 것.
    const likes = await client.like.findMany({
      where,
      orderBy: axis[sort],
      include: {
        video: {
          include: {
            user: { select: { id: true, name: true } },
            bookmarks: { where: { userId }, select: { id: true } },
          },
        },
      },
      ...cursorArgs(cursor),
    });

    const { page, nextCursor } = paginate(likes);

    // **중간 변수에 타입을 붙이고 그다음 `parse`.** 만든 객체를 바로 넘기면
    // `parse(data: unknown)`가 인자 자리의 컴파일 검사를 통째로 흡수해, 필드를
    // 빠뜨려도 `tsc`가 침묵하고 런타임 500으로 알게 된다. 이렇게 두면 컴파일이
    // 빠뜨림을, `parse`가 스프레드로 새어든 잉여를 맡는다 — `rules.md` R20.
    const result = page.map((like) => {
      const clip: PublicClip = {
        ...like.video,
        isLiked: true,
        isBookmarked: Boolean(like.video.bookmarks.length),
      };

      return PublicClipSchema.parse(clip);
    });

    return NextResponse.json<ApiListResponse<PublicClip[]>>(
      { result, meta: { nextCursor } },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);

    return ApiError("internal server error", 500);
  }
}
