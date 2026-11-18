import ClipFeed from "@/features/video/components/detail/clip-feed";
import { convertIndicatorFormat } from "@/features/video/utils/time";
import { auth } from "@/lib/auth";
import { BRAND_NAME } from "@/lib/brand";
import client from "@/lib/db";
import { ogThumbnail } from "@/lib/youtube";
import { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";

// generateMetadata + 페이지가 같은 요청에서 각각 호출 → cache로 DB 조회 1회로 dedup
const getPublicClip = cache(async (id: string) => {
  const numId = Number(id);

  if (Number.isNaN(numId)) return null;

  const sessionInfo = await auth.api.getSession({ headers: await headers() });
  const viewerId = sessionInfo?.user.id;

  const clip = await client.video.findFirst({
    where: { id: numId, isPublic: true },
    include: {
      user: { select: { id: true, name: true } },
      // 관계는 Video에 달려 있다 — user 인자 안에 넣으면 Prisma가 알 수 없는 인자로
      // 판정해 던진다(타입은 이걸 못 잡는다).
      //
      // ⚠️ 아래 **조건부 조인 전부**에 해당한다(지금 둘, 앞으로 늘어도 같다):
      // 삼항이 false면 Prisma가 조인을 건너뛰어 **결과에 그 키가 아예 없다.**
      // 타입은 항상 있는 것처럼 나오므로 `tsc`·`eslint`가 둘 다 통과한다 —
      // 읽는 쪽에서 `?.`를 빠뜨리면 비로그인 방문자에게만 500이 난다.
      // 2026-08-18에 `bookmarks`가 이 주석 두 줄 아래에서 정확히 그렇게 터졌다.
      likes: viewerId
        ? { where: { userId: viewerId }, select: { id: true } }
        : false,
      bookmarks: viewerId
        ? { where: { userId: viewerId }, select: { id: true } }
        : false,
    },
  });

  if (!clip) return null;

  // 조인 결과는 조회 재료일 뿐이라 경계에서 불리언으로 접는다(`/api/video/public`과
  // 같은 규약) — 내부 PK를 밖으로 흘리지 않고, 클라이언트는 뒤집을 수 있는 값만 받는다.
  // ⚠️ 이 시드는 `GET /api/video/[id]`와 **같은 모양이어야 한다.** 캐시가 정본이고
  // 이건 그 초기값이라, 한쪽만 늘리면 첫 렌더와 재조회 뒤 화면이 갈린다.
  const { likes, bookmarks, ...rest } = clip;

  return {
    clip: {
      ...rest,
      isLiked: Boolean(likes?.length),
      isBookmarked: Boolean(bookmarks?.length),
    },
    viewerId,
  };
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const clipInfo = await getPublicClip(id);

  if (!clipInfo) return { title: "클립을 찾을 수 없음" };

  const range = `${convertIndicatorFormat(clipInfo.clip.startAt)} ~ ${convertIndicatorFormat(
    clipInfo.clip.endAt,
  )}`;
  const description = `${clipInfo.clip.user.name}님이 자른 ${range} 구간 클립`;
  const url = `/clip/${clipInfo.clip.id}`;
  const thumbnail = await ogThumbnail(clipInfo.clip.youtubeId);
  // 썸네일이 없으면 `images`를 아예 넘기지 않는다 — 빈 배열은 "이미지 없음"으로
  // 확정돼 루트 `opengraph-image`까지 덮어버린다. 생략해야 그쪽으로 폴백된다.
  const images = thumbnail
    ? [{ ...thumbnail, alt: clipInfo.clip.name }]
    : undefined;

  return {
    title: clipInfo.clip.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      // Next는 하위 라우트의 openGraph로 루트 것을 **대체**한다(병합 아님).
      // siteName·locale을 여기 다시 적지 않으면 공유 카드에서 서비스명이 사라진다.
      type: "video.other",
      siteName: BRAND_NAME,
      locale: "ko_KR",
      title: clipInfo.clip.name,
      description,
      url,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: clipInfo.clip.name,
      description,
      images: images?.map((image) => image.url),
    },
  };
}

async function ClipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clipInfo = await getPublicClip(id);

  if (!clipInfo) notFound();

  return (
    <main className="flex h-[calc(100dvh-var(--gnb-h))] flex-col">
      <h1 className="sr-only">{clipInfo.clip.name}</h1>
      <ClipFeed
        entryClip={clipInfo.clip}
        isLoggedIn={Boolean(clipInfo.viewerId)}
      />
    </main>
  );
}

export default ClipPage;
