import {
  ClipListQuery,
  ClipListQuerySchema,
  Video,
  VideoRequestSchema,
} from "@/features/video/types/video";
import { Prisma } from "@prisma/client";
import { ApiError, ApiResponse } from "@/lib/api";
import { auth } from "@/lib/auth";
import client from "@/lib/db";
import { cursorArgs, paginate, readCursor } from "@/lib/pagination";
import { extractYoutubeId } from "@/lib/youtube";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return ApiError("session not exist", 401);
  }

  // 스키마의 필드마다 catch가 있어 던지지 않는다 — 이상한 값은 기본값으로 떨어진다.
  const q = ClipListQuerySchema.parse(
    Object.fromEntries(req.nextUrl.searchParams),
  );

  // 계산된 키(`{ [q.sort]: q.order }`)로 쓰지 않는다 — TS가 계산된 키에서 잉여 속성
  // 검사를 건너뛰어 축 이름 오타를 못 잡는다(`rules.md` R19). `Record`를 붙이면
  // 오타는 TS2561, 빠진 축은 컴파일 에러로 여기서 잡힌다.
  //
  // duration만 모양이 다른 건 nullable이기 때문이다 — Prisma는 nullable 필드에만
  // `{ sort, nulls }`를 연다. 컬럼을 NOT NULL로 좁히면 이 줄이 타입 에러가 되므로
  // 그때 단순형으로 내리면 된다.
  const axis: Record<
    ClipListQuery["sort"],
    Prisma.VideoOrderByWithRelationInput
  > = {
    createAt: { createAt: q.order },
    name: { name: q.order },
    likeCount: { likeCount: q.order },
    duration: { duration: { sort: q.order, nulls: "last" } },
  };

  try {
    const videoList = await client.video.findMany({
      where: {
        // truthy가 아니라 `!== undefined`다 — 「비공개만」의 false가 falsy라
        // truthy로 보면 필터가 통째로 빠져 전체가 나온다.
        userId: session.user.id,
        ...(q.isPublic !== undefined ? { isPublic: q.isPublic } : {}),
      },
      // 끝의 `{ id: "desc" }`는 tie-break다. 없으면 동률 구간에서 커서 페이징이
      // 행을 흘린다(2026-09-09 실측: 21행 중 1건 누락).
      orderBy: [axis[q.sort], { id: "desc" }],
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
