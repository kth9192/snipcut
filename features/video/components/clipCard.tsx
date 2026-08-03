import { PublicClip } from "../types/video";
import { thumbnailUrl } from "@/lib/youtube";
import Image from "next/image";
import Link from "next/link";
import { convertIndicatorFormat } from "../utils/time";
import CuratorAvatar from "@/components/curatorAvatar";
import ClipThumbnailFallback from "./clipThumbnailFallback";

interface ClipCardProps {
  publicClip: PublicClip;
  showAuthor?: boolean;
}

function ClipCard({ publicClip, showAuthor = true }: ClipCardProps) {
  const thumbnail = thumbnailUrl(publicClip.videoId);

  return (
    <li className="flex flex-col group">
      <Link
        href={`/clip/${publicClip.id}`}
        className="block overflow-hidden rounded-md transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-[1.02]"
      >
        <div className="relative aspect-video w-full overflow-hidden rounded-md bg-black">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={publicClip.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <ClipThumbnailFallback />
          )}
          <span className="absolute top-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-xs font-medium text-white">
            {convertIndicatorFormat(publicClip.endAt - publicClip.startAt)}
          </span>
          <div className="w-full bg-linear-to-t from-black/70 to-transparent backdrop-blur-md mask-[linear-gradient(to_top,black_40%,transparent)] absolute bottom-0 inset-x-0 pt-8 pb-2 px-3">
            <div className="text-sm font-semibold truncate text-white ">
              {publicClip.name}
            </div>
          </div>
        </div>
      </Link>
      {showAuthor && (
        <Link
          href={`/curator/${publicClip.user.id}`}
          className="flex w-fit items-center gap-2"
        >
          <CuratorAvatar
            name={publicClip.user.name}
            seed={publicClip.user.id}
          />
          <span className="font-medium text-sm">{publicClip.user.name}</span>
        </Link>
      )}
    </li>
  );
}

export default ClipCard;
