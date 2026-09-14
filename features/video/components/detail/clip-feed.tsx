"use client";

import { useEffect, useRef, useState } from "react";
import { usePublicClipList } from "../../api/public-list";
import { ClipDetail, ExploreQuery } from "../../types/video";
import ClipSlide from "./clip-slide";
import { useClipDetail } from "../../api/clip-detail";

interface ClipFeedProps {
  isLoggedIn: boolean;
  entryClip: ClipDetail;
  query?: ExploreQuery;
}

function ClipFeed({ entryClip, isLoggedIn, query }: ClipFeedProps) {
  const { clips, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    usePublicClipList(query);

  const rootRef = useRef<HTMLOListElement | null>(null);

  const { data } = useClipDetail(entryClip.id, entryClip);
  const head = data.result;
  const slides = [head, ...clips.filter((c) => c.id !== head.id)];

  const [activeIdx, setActiveIdx] = useState<number>(0);

  const [volume, setVolume] = useState(0.7);
  // 첫 재생은 반드시 muted다 — 제스처 없는 play()를 브라우저가 unmuted면 거부하고,
  // player.tsx의 .catch(() => {})가 그 거부를 삼켜 조용히 안 뜬다.
  const [isMuted, setIsMuted] = useState(true);

  // 볼륨과 음소거는 독립 축이라 묶어주지 않으면 컨트롤이 하지 않는 일을 약속한다.
  // 올렸는데 음소거면 안 들리고, 해제했는데 볼륨이 0이어도 안 들린다.
  const handleVolumeChange = (v: number) => {
    setVolume(v);
    if (v > 0) setIsMuted(false);
  };

  const handleToggleMute = () => {
    if (isMuted && volume === 0) setVolume(0.5);
    setIsMuted((prev) => !prev);
  };

  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;

    if (activeIdx >= slides.length - 3) fetchNextPage();
  }, [
    activeIdx,
    hasNextPage,
    isFetchingNextPage,
    slides.length,
    fetchNextPage,
  ]);

  useEffect(() => {
    const root = rootRef.current;

    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const winner = entries.find((e) => e.intersectionRatio >= 0.6);
        if (winner)
          setActiveIdx(Number((winner.target as HTMLElement).dataset.index));
      },
      { root, threshold: 0.6 },
    );

    root.querySelectorAll("[data-index]").forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [slides.length]);

  if (error) return <div>오류로 인해 표시할 수 없습니다.</div>;

  return (
    <ol
      ref={rootRef}
      className="flex-1 min-h-0 overflow-y-auto snap-y overscroll-contain snap-mandatory"
    >
      {slides.map((clip, idx) => (
        <li
          key={clip.id}
          data-index={idx}
          className="snap-start h-full snap-always"
        >
          <ClipSlide
            clip={clip}
            isMuted={isMuted}
            volume={volume}
            isLoggedIn={isLoggedIn}
            isActive={idx === activeIdx}
            isNear={Math.abs(idx - activeIdx) <= 1}
            handleToggleMute={handleToggleMute}
            handleVolumeChange={handleVolumeChange}
          />
        </li>
      ))}
    </ol>
  );
}

export default ClipFeed;
