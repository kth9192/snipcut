import { z } from "zod";
import { auth } from "@/lib/auth";
import { ClipDetail, VideoPatchSchema } from "@/features/video/types/video";
import client from "@/lib/db";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { ApiError, ApiResponse } from "@/lib/api";
import { parsePositiveInt4 } from "@/lib/int4";
import { Prisma } from "@prisma/client";

// 남의 클립·없는 클립·읽을 수 없는 id는 모두 같은 404다 — 무엇이 있는지 알려 주지 않는다.
// update·delete는 where에 맞는 행이 없으면 P2025를 던진다.
const isNotFound = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2025";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/video/[id]">,
) {
  const { id } = await ctx.params;
  const numId = parsePositiveInt4(id);

  const sessionInfo = await auth.api.getSession({ headers: await headers() });
  const viewerId = sessionInfo?.user.id;

  if (!numId) return ApiError("not found", 404);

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
  const numId = parsePositiveInt4(id);

  if (!numId) return ApiError("not found", 404);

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
    if (isNotFound(error)) return ApiError("not found", 404);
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

  const numId = parsePositiveInt4(id);

  if (!numId) return ApiError("not found", 404);

  try {
    await client.video.delete({
      where: { id: numId, userId: session.user.id },
    });
    return NextResponse.json({ result: true });
  } catch (error) {
    if (isNotFound(error)) return ApiError("not found", 404);
    console.error(error);
    return ApiError("Internal server error", 500);
  }
}
