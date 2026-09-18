import { z } from "zod";
import { auth } from "@/lib/auth";
import { ClipDetail, VideoPatchSchema } from "@/features/video/types/video";
import client from "@/lib/db";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { ApiError, ApiResponse } from "@/lib/api";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/video/[id]">,
) {
  const { id } = await ctx.params;
  const numId = Number(id);

  const sessionInfo = await auth.api.getSession({ headers: await headers() });
  const viewerId = sessionInfo?.user.id;

  if (Number.isNaN(numId)) return ApiError("not found", 404);

  try {
    const clip = await client.video.findFirst({
      where: {
        id: numId,
        isPublic: true,
      },
      include: {
        user: { select: { id: true, name: true } },
        likes: viewerId
          ? { where: { userId: viewerId }, select: { id: true } }
          : false,
        bookmarks: viewerId
          ? { where: { userId: viewerId }, select: { id: true } }
          : false,
      },
    });

    if (!clip) return ApiError("not found", 404);

    const { likes, bookmarks, ...rest } = clip;

    return NextResponse.json<ApiResponse<ClipDetail>>(
      {
        result: {
          ...rest,
          isLiked: Boolean(likes?.length),
          isBookmarked: Boolean(bookmarks?.length),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);
    return ApiError("Internal server error", 500);
  }
}

export async function PATCH(
  req: NextRequest,
  ctx: RouteContext<"/api/video/[id]">,
) {
  const sessionInfo = await auth.api.getSession({ headers: await headers() });

  if (!sessionInfo || !sessionInfo.user)
    return ApiError("session not exist", 401);

  const { id } = await ctx.params;
  const numId = Number(id);

  if (Number.isNaN(numId) || numId <= 0) return ApiError("not found", 404);

  const parsed = VideoPatchSchema.safeParse(await req.json());

  if (!parsed.success)
    return ApiError(
      "입력값이 올바르지 않습니다",
      400,
      z.flattenError(parsed.error).fieldErrors,
    );

  const { isPublic } = parsed.data;

  try {
    const result = await client.video.update({
      where: { id: numId, userId: sessionInfo.user.id },
      data: { isPublic },
    });

    return NextResponse.json({ result }, { status: 200 });
  } catch (error) {
    console.error(error);
    return ApiError("Internal server error", 500);
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<"/api/video/[id]">,
) {
  const session = await auth.api.getSession({ headers: await headers() });
  const { id } = await ctx.params;

  if (!session?.user) {
    return ApiError("session not exist", 401);
  }

  try {
    await client.video.delete({
      where: { id: Number(id), userId: session.user.id },
    });
    return NextResponse.json({ result: true });
  } catch (error) {
    console.error(error);
    return ApiError("Internal server error", 500);
  }
}
