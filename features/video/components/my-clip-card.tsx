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
          <div className="flex items-center gap-2">
            {/* 라벨은 **대상**을, 스위치는 **상태**를 말한다 — 역할이 안 겹치므로
                「이진 상태를 기물 둘로」에 걸리지 않는다. 라벨이 「공개/비공개」로
                변하면 그때는 걸린다. `aria-label`이 접근명을 덮는 건 의도다 —
                목록에 스위치가 여럿이라 「공개」만으로는 서로 구별되지 않는다
                (보이는 「공개」를 접근명이 포함하므로 WCAG 2.5.3은 지켜진다). */}
            <label
              htmlFor={`clip-public-${clip.id}`}
              className="cursor-pointer select-none"
            >
              공개
            </label>
            <Switch
              id={`clip-public-${clip.id}`}
              checked={clip.isPublic}
              size="sm"
              onCheckedChange={(isPublic) =>
                togglePublic({ id: clip.id, isPublic })
              }
              aria-label={`${clip.name} 공개`}
            />
          </div>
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
