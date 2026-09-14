"use client";

import { thumbnailUrl } from "@/lib/youtube";
import Image from "next/image";
import { usePublicClipList } from "../../api/public-list";
import { Video } from "../../types/video";
import ClipThumbnailFallback from "../clip-thumbnail-fallback";
import { convertIndicatorFormat } from "../../utils/time";
import SectionLabel from "@/components/section-label";

interface DemoStripProps {
  onSelect: (video: Video) => void;
}

function DemoStrip({ onSelect }: DemoStripProps) {
  const { clips, isLoading } = usePublicClipList();

  // 여기 `isLoading`은 **목록**의 것이다 — `page.tsx`가 이 컴포넌트를 감쌀 때 보는
  // 세션 `isLoading`과 이름만 같고 막는 것이 다르다(그쪽은 남의 클립이 떴다 사라지는
  // 것을 막고, 이쪽은 번쩍임을 막는다). 스켈레톤도 스피너도 두지 않는 건 이게
  // 시연이라서다 — 첫 화면에서 연출되는 순간은 하나여야 한다(`design.md`).
  // 빈 배열을 같이 접는 이유는 다르다: 라벨만 남은 칼럼은 「고장」으로 읽힌다.
  if (isLoading || clips.length === 0) return null;

  // 라벨과 `aside`를 `page.tsx`가 아니라 여기서 든다 — 위 가드가 `null`을 반환할 때
  // 밖에 남는 것이 없어야 한다. 밖에 두면 라벨만 뜨거나(로딩·0개) 빈 칼럼이 384px을
  // 그대로 먹어 편집기가 왼쪽으로 밀린다. **로그인 쪽(`ClipList`)과 일부러 다르다**:
  // 내 클립은 0개여도 「클립이 없습니다」를 말해야 하니 라벨이 밖에 있어야 하고,
  // 시연 목록은 통째로 사라져야 한다. 조건이 다르니 소유자도 다르다.
  return (
    <aside className="relative flex w-full max-w-sm flex-col gap-4">
      <SectionLabel>이런 순간들</SectionLabel>
      <ol className="flex flex-col gap-3">
        {clips.slice(0, 5).map((clip) => {
          const thumbnail = thumbnailUrl(clip.youtubeId);
          return (
            <li key={clip.id}>
              <button
                type="button"
                onClick={() => onSelect(clip)}
                // `block`이 있어야 한다 — 버튼 기본값 `inline-block`은 li의 라인
                // 박스에 디센더 자리를 남겨 카드마다 7px이 붙는다(실측 252 vs 245).
                className="block w-full text-left group"
              >
                {/* 뱃지의 `absolute`가 기대는 `relative`가 이 div다. 밖으로 나가면
                  가장 가까운 positioned 조상이 위 `aside`가 되어 뱃지 다섯이
                  칼럼 우상단 한 점에 겹쳐 쌓인다. */}
                <div className="relative w-full aspect-video overflow-hidden rounded-md">
                  {thumbnail ? (
                    // 이름은 바로 아래 `<span>`이 이미 말한다. 여기에 또 넣으면
                    // 스크린리더가 같은 클립을 두 번 읽으므로 장식으로 둔다.
                    <Image
                      src={thumbnail}
                      alt=""
                      fill
                      sizes="384px"
                      className="object-cover"
                    />
                  ) : (
                    <ClipThumbnailFallback />
                  )}
                  <span className="absolute top-2 right-2 rounded bg-scrim px-1.5 py-0.5 text-xs font-medium tabular-nums text-on-media">
                    {convertIndicatorFormat(clip.endAt - clip.startAt)}
                  </span>
                </div>
                {/* `<button>`은 phrasing content만 받으므로 `<p>`를 쓰지 않는다. */}
                <span className="mt-1.5 block line-clamp-2 text-sm font-medium">
                  {clip.name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

export default DemoStrip;
