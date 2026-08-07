import ClipViewer from "@/features/video/components/clipViewer";
import { convertIndicatorFormat } from "@/features/video/utils/time";
import { auth } from "@/lib/auth";
import { BRAND_NAME } from "@/lib/brand";
import client from "@/lib/db";
import { ogThumbnail } from "@/lib/youtube";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

// generateMetadata + 페이지가 같은 요청에서 각각 호출 → cache로 DB 조회 1회로 dedup
const getPublicClip = cache(async (id: string) => {
  const numId = Number(id);
  const sessionInfo = await auth.api.getSession();

  if (Number.isNaN(numId)) return null;

  return client.video.findFirst({
    where: { id: numId, isPublic: true },
    include: {
      user: {
        select: { id: true, name: true },
        like: sessionInfo?.user.id
          ? { where: { userId: sessionInfo.user.id }, select: { id: true } }
          : false,
      },
    },
  });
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

  return <ClipViewer clip={clip} />;
}

export default ClipPage;
