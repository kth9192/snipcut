import CuratorProfileView from "@/features/curator/components/curator-profile";
import { ExploreQuerySchema } from "@/features/video/types/video";
import { BRAND_NAME } from "@/lib/brand";
import client from "@/lib/db";
import { notFound } from "next/navigation";
import type { Metadata } from "next/types";
import { cache } from "react";

const getCurator = cache(async (id: string) =>
  client.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      image: true,
      description: true,
      _count: { select: { videos: { where: { isPublic: true } } } },
    },
  }),
);

export async function generateMetadata({
  params,
}: PageProps<"/curator/[id]">): Promise<Metadata> {
  const { id } = await params;

  const curator = await getCurator(id);

  if (!curator) return notFound();

  const count = curator._count.videos;
  const description = `공개 클립 ${count}개`;
  const url = `/curator/${curator.id}`;

  return {
    title: curator.name,
    description,
    alternates: { canonical: url },
    robots: count === 0 ? { index: false } : undefined,
    openGraph: {
      type: "profile",
      siteName: BRAND_NAME,
      locale: "ko_KR",
      title: curator.name,
      description,
      url,
    },
  };
}

export default async function CuratorProfilePage({
  params,
  searchParams,
}: PageProps<"/curator/[id]">) {
  const { id } = await params;
  const query = ExploreQuerySchema.parse(await searchParams);

  const curator = await getCurator(id);

  if (!curator) notFound();

  return (
    <main className="w-full flex-1 max-w-7xl mx-auto px-4 py-16 flex flex-col">
      <CuratorProfileView
        curator={curator}
        clipCount={curator._count.videos}
        query={query}
      />
    </main>
  );
}
