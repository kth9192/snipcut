import { PublicClip } from "../types/video";
import { thumbnailUrl } from "@/lib/youtube";
import Image from "next/image";
import Link from "next/link";
import { convertIndicatorFormat } from "../utils/time";
import ClipThumbnailFallback from "./clip-thumbnail-fallback";
import { ThumbsUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface ClipCardProps {
  publicClip: PublicClip;
}

function ClipCard({ publicClip }: ClipCardProps) {
  const thumbnail = thumbnailUrl(publicClip.youtubeId);

  return (
    <li className="flex flex-col group gap-2">
      <Link
        href={`/clip/${publicClip.id}`}
        className="block overflow-hidden rounded-md transition duration-300 group-hover:-translate-y-0.5 group-hover:scale-[1.02]"
      >
        <div className="relative aspect-video w-full overflow-hidden rounded-md bg-background">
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
          <span className="absolute top-2 right-2 rounded bg-scrim px-1.5 py-0.5 text-xs font-medium tabular-nums text-on-media">
            {convertIndicatorFormat(publicClip.endAt - publicClip.startAt)}
          </span>
          <div className="flex justify-between items-end w-full bg-linear-to-t from-scrim to-transparent backdrop-blur-md mask-[linear-gradient(to_top,black_40%,transparent)] absolute bottom-0 inset-x-0 pt-8 pb-2 px-3">
            <span className="font-medium truncate text-on-media ">
              {publicClip.name}
            </span>

            <div className="flex items-center gap-1">
              <ThumbsUp
                className={cn(
                  "size-4 group-hover:scale-[1.03] duration-300",
                  publicClip.isLiked
                    ? "fill-current text-like"
                    : "text-on-media fill-current",
                )}
              />
              <span className="group-hover:scale-[1.02] duration-300 text-on-media">
                {publicClip.likeCount}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </li>
  );
}

export default ClipCard;
