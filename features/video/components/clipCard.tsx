import { Video } from "../types/video";
import { thumbnailUrl } from "@/lib/youtube";
import Image from "next/image";
import Link from "next/link";
import { convertIndicatorFormat } from "../utils/time";

interface ClipCardProps {
  video: Video;
}

function ClipCard({ video }: ClipCardProps) {
  return (
    <li className="flex flex-col gap-2 group font-medium">
      <Link href={`/clip/${video.id}`} className="block">
        <div className="relative aspect-video w-full overflow-hidden rounded-md bg-black">
          <Image
            src={
              thumbnailUrl(video.videoId) ??
              "/fullback_video_thumbnail_placeholder.svg"
            }
            alt={video.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
          <div className="w-full backdrop-blur-md bg-black/50 absolute bottom-0 px-4">
            <div className="text-lg font-semibold truncate text-white text-right">
              {video.name}
            </div>
            <div className="text-right text-white">
              {convertIndicatorFormat(video.endAt - video.startAt)}
            </div>
          </div>
        </div>
      </Link>
    </li>
  );
}

export default ClipCard;
