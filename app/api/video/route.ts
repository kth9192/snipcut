import { z } from "zod";
import { Video, VideoRequestSchema } from "@/features/video/types/video";
import { auth } from "@/lib/auth";
import client from "@/lib/db";
import { extractYoutubeId } from "@/lib/youtube";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { ApiError, ApiResponse } from "@/lib/api";
import { cursorArgs, paginate, readCursor } from "@/lib/pagination";

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return ApiError("session not exist", 401);
  }

  try {
    const videoList = await client.video.findMany({
      where: { userId: session.user.id },
      orderBy: { id: "desc" },
      ...cursorArgs(readCursor(req.nextUrl.searchParams)),
    });

    const { page, nextCursor } = paginate(videoList);

    return NextResponse.json<ApiResponse<Video[]>>({
      result: page,
      meta: { nextCursor },
    });
  } catch (error) {
    console.error(error);
    return ApiError("Internal server error", 500);
  }
}

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return ApiError("session not exist", 401);
  }

  try {
    const body = await req.json();
    const parsed = VideoRequestSchema.safeParse(body?.data);

    if (!parsed.success) {
      return ApiError(
        "입력값이 올바르지 않습니다.",
        400,
        z.flattenError(parsed.error).fieldErrors,
      );
    }

    const { name, startAt, endAt, videoUrl, duration } = parsed.data;

    await client.video.create({
      data: {
        name,
        startAt,
        endAt,
        videoUrl,
        duration,
        youtubeId: extractYoutubeId(videoUrl),
        user: {
          connect: { id: session.user.id },
        },
      },
    });

    return NextResponse.json({ result: "ok" }, { status: 201 });
  } catch (error) {
    console.error(error);
    return ApiError("Internal server error", 500);
  }
}
