import { convertIndicatorFormat } from "@/features/video/utils/time";
import { thumbnailUrl } from "@/lib/youtube";
import { ThumbsUp } from "lucide-react";
import Image from "next/image";
import { Switch } from "@/components/ui/switch";
import { useToggleClipPublic } from "../api/clip-list";
import { Video } from "../types/video";
import ClipThumbnailFallback from "./clip-thumbnail-fallback";

interface MyClipProps {
  clip: Video;
}

function MyClipCard({ clip }: MyClipProps) {
  const thumbnail = thumbnailUrl(clip.youtubeId);
  const { mutate: togglePublic } = useToggleClipPublic();

  return (
    <li className="group">
      <div className="flex flex-col overflow-hidden rounded-md bg-stage">
        {/* 상단 — 조작. `checked`를 서버 상태에 묶어야 낙관적 갱신이 화면에 보인다
            (`clip-list.ts`의 `useToggleClipPublic` 주석). 스위치 하나가 공개 여부를
            표시하고 조작한다 — 자물쇠 표식을 따로 두지 않는다(`/design.md` § 금지). */}
        <div className="flex items-center justify-between px-3 py-3 text-sm font-medium tabular-nums text-on-media">
          <Switch
            checked={clip.isPublic}
            onCheckedChange={(isPublic) =>
              togglePublic({ id: clip.id, isPublic })
            }
            aria-label={`${clip.name} 공개`}
          />
          <span>{convertIndicatorFormat(clip.endAt - clip.startAt)}</span>
        </div>

        <div className="relative aspect-video w-full">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={clip.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <ClipThumbnailFallback />
          )}
        </div>

        {/* 하단 — 정보. 썸네일 **위**가 아니라 옆이라 `scrim` 그라디언트를 쓰지 않는다.
            제목의 `min-w-0`은 truncate가 실제로 먹게 한다 — 없으면 flex 항목이 내용
            너비 아래로 안 줄어들어 긴 제목이 좋아요 수를 밀어낸다. */}
        <div className="flex items-center justify-between gap-2 px-3 py-3 text-on-media">
          <span className="min-w-0 truncate text-sm font-medium">
            {clip.name}
          </span>

          <div className="flex shrink-0 items-center gap-1 text-sm tabular-nums">
            <ThumbsUp className="size-4" />
            <span>{clip.likeCount}</span>
          </div>
        </div>
      </div>
    </li>
  );
}

export default MyClipCard;
