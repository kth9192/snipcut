import { VideoRequestSchema } from "@/features/video/types/video";
import { ApiError } from "@/lib/api";
import { auth } from "@/lib/auth";
import client from "@/lib/db";
import { extractYoutubeId } from "@/lib/youtube";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// 생성 전용이다. 목록 조회는 `/api/video/my`로 갔다 — 루트는 리소스, 하위는 스코프
// (`my`·`public`·`liked`·`bookmarked`)로 가른다.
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
