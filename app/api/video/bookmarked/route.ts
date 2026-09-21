import { PublicClip, PublicClipSchema } from "@/features/video/types/video";
import { ApiError, ApiListResponse } from "@/lib/api";
import { auth } from "@/lib/auth";
import client from "@/lib/db";
import { cursorArgs, paginate, readCursor } from "@/lib/pagination";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const sessionInfo = await auth.api.getSession({ headers: await headers() });

  if (!sessionInfo || !sessionInfo.user)
    return ApiError("session not exist", 401);

  const userId = sessionInfo.user.id;

  try {
    const bookmarks = await client.bookmark.findMany({
      where: { userId, video: { isPublic: true } },
      orderBy: { id: "desc" },
      include: {
        video: {
          include: {
            user: { select: { id: true, name: true } },
            likes: { where: { userId }, select: { id: true } },
          },
        },
      },
      ...cursorArgs(readCursor(req.nextUrl.searchParams)),
    });

    const { page, nextCursor } = paginate(bookmarks);

    const result = page.map((bookmark) => {
      const clip: PublicClip = {
        ...bookmark.video,
        isLiked: Boolean(bookmark.video.likes.length),
        isBookmarked: true,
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
