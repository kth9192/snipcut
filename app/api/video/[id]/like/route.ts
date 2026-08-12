import { z } from "zod";
import { VideoLikeRequestSchema } from "@/features/video/types/video";
import { ApiError } from "@/lib/api";
import { auth } from "@/lib/auth";
import client from "@/lib/db";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  req: NextRequest,
  ctx: RouteContext<"/api/video/[id]/like">,
) {
  const sessionInfo = await auth.api.getSession({ headers: await headers() });

  if (!sessionInfo || !sessionInfo.user)
    return ApiError("session not exist", 401);

  const { id } = await ctx.params;
  const numId = Number(id);

  if (Number.isNaN(numId) || numId <= 0) return ApiError("not found", 404);

  const parsed = VideoLikeRequestSchema.safeParse(await req.json());

  if (!parsed.success)
    return ApiError(
      "입력값이 올바르지 않습니다",
      400,
      z.flattenError(parsed.error).fieldErrors,
    );

  const { isLike } = parsed.data;
  const userId = sessionInfo.user.id;

  try {
    const likeCount = await client.$transaction(async (tx) => {
      // 카운터를 함께 읽어둔다 — 아무것도 바꾸지 않는 경우(이미 그 상태)에도
      // 응답에는 최신 likeCount가 실려야 클라이언트 캐시가 어긋나지 않는다.
      // 내 클립은 여기서 걸러 404로 떨어뜨린다 — UI가 버튼을 숨기지만 강제는 경계에서.
      const video = await tx.video.findFirst({
        where: { id: numId, isPublic: true, userId: { not: userId } },
        select: { likeCount: true },
      });

      if (!video) return null;

      // 토글은 **멱등**이다. `create`는 이미 좋아요한 클립에서 unique 제약(P2002)에
      // 걸려 500이 됐다 — "행을 만들어줘"가 아니라 "좋아요 상태로 만들어줘"이므로
      // 이미 그 상태면 아무 일도 안 일어나는 게 맞다. 연타·두 탭·재시도로 요청이
      // 겹쳐도 행이 실제로 움직인 경우에만 카운터를 건드려 값이 어긋나지 않는다.
      const { count } = isLike
        ? await tx.like.createMany({
            data: { videoId: numId, userId },
            skipDuplicates: true,
          })
        : await tx.like.deleteMany({ where: { videoId: numId, userId } });

      if (count === 0) return video.likeCount;

      const updated = await tx.video.update({
        where: { id: numId },
        data: isLike
          ? { likeCount: { increment: 1 } }
          : { likeCount: { decrement: 1 } },
        select: { likeCount: true },
      });

      return updated.likeCount;
    });

    if (likeCount === null) return ApiError("not found", 404);

    // 멱등이므로 최종 상태는 행이 움직였는지와 무관하게 언제나 요청한 isLike다.
    return NextResponse.json(
      { result: { videoId: numId, isLike, likeCount } },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);

    return ApiError("Internal server error", 500);
  }
}
