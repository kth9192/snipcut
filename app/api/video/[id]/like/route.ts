import { z } from "zod";
import {
  LikeToggleResult,
  VideoLikeRequestSchema,
} from "@/features/video/types/video";
import { ApiError, ApiResponse } from "@/lib/api";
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
      // 존재·공개 여부 가드. **카운터는 여기서 읽지 않는다** — 트랜잭션 시작
      // 시점의 값이라 그 사이 남이 누른 좋아요를 모르는데, 클라이언트는 응답을
      // "서버 확정값"으로 믿고 낙관적 값을 덮으므로 카운트가 오히려 뒤로 간다.
      // 자기 클립도 누를 수 있다(2026-08-13 금지 해제) — 남은 제약은 isPublic 하나다.
      const video = await tx.video.findFirst({
        where: { id: numId, isPublic: true },
        select: { id: true },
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

      // 행이 안 움직였어도 응답엔 최신 카운트가 실려야 한다 — 그 사이 남이 눌렀을
      // 수 있다. 드문 경로(연타·두 탭·재시도)에만 조회 1회를 물리고, 실제 토글은
      // 아래 update가 갱신된 행을 그대로 돌려주므로 추가 왕복이 없다.
      if (count === 0) {
        const fresh = await tx.video.findUnique({
          where: { id: numId },
          select: { likeCount: true },
        });

        // null은 그 사이 클립이 지워진 경우뿐이다 — 클라이언트는 다음 조회에서 404를 받는다
        return fresh?.likeCount ?? 0;
      }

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
    return NextResponse.json<ApiResponse<LikeToggleResult>>(
      { result: { videoId: numId, isLike, likeCount } },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);

    return ApiError("Internal server error", 500);
  }
}
