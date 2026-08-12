import { z } from "zod";
import { VideoRequestSchema } from "@/features/video/types/video";
import { auth } from "@/lib/auth";
import client from "@/lib/db";
import { extractYoutubeId } from "@/lib/youtube";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { ApiError } from "@/lib/api";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return ApiError("session not exist", 401);
  }

  try {
    const videoList = await client.video.findMany({
      where: { userId: session.user.id },
    });
    return NextResponse.json({ result: videoList });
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

    const { name, startAt, endAt, videoUrl } = parsed.data;

    await client.video.create({
      data: {
        name,
        startAt,
        endAt,
        videoUrl,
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
