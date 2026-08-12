import ClipViewer from "@/features/video/components/clipViewer";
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
      // 판정해 던진다(타입은 이걸 못 잡는다). 비로그인이면 조인 자체를 건너뛰므로
      // 결과에 like 키가 아예 없다 → 옵셔널 접근 필수.
      like: viewerId
        ? { where: { userId: viewerId }, select: { id: true } }
        : false,
    },
  });

  if (!clip) return null;

  // like는 조회 재료일 뿐이라 경계에서 isLiked로 접는다(`/api/video/public`과 같은 규약).
  // 소유 판정도 여기서 — 클라이언트 세션을 기다리면 버튼이 한 번 깜빡인다.
  const { like, ...rest } = clip;

  return {
    ...rest,
    isLiked: Boolean(like?.length),
    isOwner: rest.userId === viewerId,
  };
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const clip = await getPublicClip(id);

  if (!clip) return { title: "클립을 찾을 수 없음" };

  const range = `${convertIndicatorFormat(clip.startAt)} ~ ${convertIndicatorFormat(
    clip.endAt,
  )}`;
  const description = `${clip.user.name}님이 자른 ${range} 구간 클립`;
  const url = `/clip/${clip.id}`;
  const thumbnail = await ogThumbnail(clip.youtubeId);
  // 썸네일이 없으면 `images`를 아예 넘기지 않는다 — 빈 배열은 "이미지 없음"으로
  // 확정돼 루트 `opengraph-image`까지 덮어버린다. 생략해야 그쪽으로 폴백된다.
  const images = thumbnail ? [{ ...thumbnail, alt: clip.name }] : undefined;

  return {
    title: clip.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      // Next는 하위 라우트의 openGraph로 루트 것을 **대체**한다(병합 아님).
      // siteName·locale을 여기 다시 적지 않으면 공유 카드에서 서비스명이 사라진다.
      type: "video.other",
      siteName: BRAND_NAME,
      locale: "ko_KR",
      title: clip.name,
      description,
      url,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: clip.name,
      description,
      images: images?.map((image) => image.url),
    },
  };
}

async function ClipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clip = await getPublicClip(id);

  if (!clip) notFound();

  return <ClipViewer clip={clip} isOwner={clip.isOwner} />;
}

export default ClipPage;
