import ClipPreview from "@/features/video/components/detail/clip-preview";
import { auth } from "@/lib/auth";
import client from "@/lib/db";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

const getPreviewClip = async (id: string) => {
  const numId = Number(id);

  const sessionInfo = await auth.api.getSession({ headers: await headers() });

  if (Number.isNaN(numId)) return null;
  if (!sessionInfo) return null;

  const clip = await client.video.findFirst({
    where: { id: numId, userId: sessionInfo.user.id },
    include: {
      user: { select: { id: true, name: true } },
    },
  });

  return clip;
};

export default async function PreviewPage({
  params,
}: PageProps<"/me/clips/[id]">) {
  const { id } = await params;

  const clip = await getPreviewClip(id);

  if (!clip) notFound();

  return (
    <div className="">
      <ClipPreview clip={clip} />
    </div>
  );
}
