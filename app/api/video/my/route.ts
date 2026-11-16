import {
  ClipListQuery,
  ClipListQuerySchema,
  Video,
} from "@/features/video/types/video";
import { ApiError, ApiListResponse } from "@/lib/api";
import { auth } from "@/lib/auth";
import client from "@/lib/db";
import { PAGE_SIZE } from "@/lib/pagination";
import { Prisma } from "@prisma/client";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

// 내 클립 목록. 비공개까지 나가는 **소유자 전용** 표면이라 세션이 없으면 여기서 끊는다 —
// `userId`를 `undefined`인 채로 `where`에 넣으면 Prisma가 조건을 통째로 버려서 전원의
// 클립이 나간다. 아래 `isPublic`의 `!== undefined`와 같은 함정이고, 이쪽이 더 비싸다.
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

  const axis: Record<
    ClipListQuery["sort"],
    Prisma.VideoOrderByWithRelationInput
  > = {
    createAt: { createAt: q.order },
    name: { name: q.order },
    likeCount: { likeCount: q.order },
    duration: { duration: q.order },
  };

  try {
    // truthy가 아니라 `!== undefined`다 — 「비공개만」의 false가 falsy라
    // truthy로 보면 필터가 통째로 빠져 전체가 나온다.
    const where = {
      userId: session.user.id,
      ...(q.isPublic !== undefined ? { isPublic: q.isPublic } : {}),
      ...(q.title
        ? { name: { contains: q.title, mode: "insensitive" as const } }
        : {}),
    };

    // 목록과 총 개수를 **한 트랜잭션에서** 읽는다. 따로 읽으면 그 사이의 삭제가
    // 끼어들어 「총 3페이지인데 3페이지가 비었다」가 된다 — 화면만 보고는 원인을
    // 못 찾는 종류다. 같은 이유로 `where`는 변수로 공유한다(둘이 어긋나면 안 된다).
    const [videoList, total] = await client.$transaction([
      client.video.findMany({
        where,
        // 끝의 `{ id: "desc" }`는 tie-break다. 정렬이 불안정하면 `skip`/`take`에서
        // 같은 행이 두 페이지에 나오거나 빠진다(2026-09-09 실측: 동률 21행에서 1건 누락).
        orderBy: [axis[q.sort], { id: "desc" }],
        skip: (q.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      client.video.count({ where }),
    ]);

    return NextResponse.json<ApiListResponse<Video[], { total: number }>>({
      result: videoList,
      meta: { total },
    });
  } catch (error) {
    console.error(error);
    return ApiError("Internal server error", 500);
  }
}
