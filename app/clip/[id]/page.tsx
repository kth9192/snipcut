import ClipViewer from "@/features/video/components/clipViewer";
import client from "@/lib/db";
import { thumbnailUrl } from "@/lib/youtube";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

// generateMetadata + 페이지가 같은 요청에서 각각 호출 → cache로 DB 조회 1회로 dedup
const getPublicClip = cache(async (id: string) => {
  const numId = Number(id);

  if (Number.isNaN(numId)) return null;

  return client.video.findFirst({ where: { id: numId, isPublic: true } });
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const clip = await getPublicClip(id);

  if (!clip) return { title: "클립을 찾을 수 없음" };

  return {
    title: clip.name,
    openGraph: {
      title: clip.name,
      images: clip.videoId ? [thumbnailUrl(clip.videoId)!] : [],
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
