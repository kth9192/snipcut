import { VideoBookmarkRequestSchema } from "@/features/video/types/video";
import { ApiError, ApiResponse } from "@/lib/api";
import { auth } from "@/lib/auth";
import client from "@/lib/db";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

export async function PATCH(
  req: NextRequest,
  ctx: RouteContext<"/api/video/[id]/bookmark">,
) {
  const sessionInfo = await auth.api.getSession({ headers: await headers() });

  if (!sessionInfo || !sessionInfo.user)
    return ApiError("session not exist", 401);

  const { id } = await ctx.params;
  const numId = Number(id);

  if (Number.isNaN(numId) || numId <= 0) return ApiError("not found", 404);

  const parsed = VideoBookmarkRequestSchema.safeParse(await req.json());

  if (!parsed.success) {
    return ApiError(
      "입력값이 올바르지 않습니다",
      400,
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  const { isBookmark: isBookmarked } = parsed.data;
  const userId = sessionInfo.user.id;

  try {
    const video = await client.video.findFirst({
      where: { id: numId, isPublic: true },
      select: { id: true },
    });

    if (!video) return ApiError("not found", 404);

    if (isBookmarked) {
      await client.bookmark.createMany({
        data: { videoId: numId, userId },
        skipDuplicates: true,
      });
    } else {
      await client.bookmark.deleteMany({
        where: { videoId: numId, userId },
      });
    }

    return NextResponse.json<ApiResponse<boolean>>(
      { result: true },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);

    return ApiError("internal server error", 500);
  }
}
