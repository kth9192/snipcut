import ClipCutter from "@/features/video/components/editor/clip-cutter";
import { auth } from "@/lib/auth";
import client from "@/lib/db";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import React from "react";

const getRecutResource = async (id: string) => {
  const numId = Number(id);
  if (Number.isNaN(numId)) return null;

  const sessionInfo = await auth.api.getSession({ headers: await headers() });

  if (!sessionInfo) return null;

  return client.video.findFirst({
    where: {
      id: numId,
      userId: sessionInfo.user.id,
    },

    select: {
      name: true,
      videoUrl: true,
      startAt: true,
      endAt: true,
    },
  });
};

async function RecutPage({ params }: PageProps<"/me/clips/[id]/recut">) {
  const { id } = await params;
  const clip = await getRecutResource(id);

  if (!clip) return notFound();

  return (
    <div className="flex w-full flex-col items-center">
      <ClipCutter
        isLoggedIn
        isLoading={false}
        heading={`${clip.name}에서 새로 자르기`}
        source={{
          videoUrl: clip.videoUrl,
          startAt: clip.startAt,
          endAt: clip.endAt,
        }}
        savedHref="/me/clips"
      />
    </div>
  );
}

export default RecutPage;
