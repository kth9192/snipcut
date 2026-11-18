"use client";

import CuratorAvatar from "@/components/curator-avatar";
import Link from "next/link";
import React, { useRef } from "react";
import useVideoHotkeys from "../../hooks/use-video-hotkeys";
import Player from "../player";
import ClipChrome from "./clip-chrome";
import { ClipAuthor, Video } from "../../types/video";

type StageClip = Pick<Video, "videoUrl" | "startAt" | "endAt" | "name"> & {
  user: ClipAuthor;
};

interface ClipStageProps {
  clip: StageClip;
  isMuted: boolean;
  volume: number;
  isActive?: boolean;
  isNear?: boolean;
  actions?: React.ReactNode;
  handleToggleMute: () => void;
  handleVolumeChange: (v: number) => void;
}

function ClipStage({
  clip,
  isMuted,
  volume,
  isActive = true,
  isNear = true,
  actions,
  handleToggleMute,
  handleVolumeChange,
}: ClipStageProps) {
  const playerRef = useRef<HTMLVideoElement | null>(null);
  useVideoHotkeys({
    ref: playerRef,
    enabled: isActive,
    onToggleMute: handleToggleMute,
  });

  // 1fr…auto…1fr이 위아래 레터박스 대칭과 스테이지 세로 중앙을 동시에 낸다.
  return (
    <div
      className={
        "grid grid-cols-1 grid-rows-[1fr_auto_1fr] flex-1 mx-auto w-full max-w-120 overflow-hidden rounded-xl bg-stage"
      }
    >
      {/* 상단 레터박스 */}
      <div className="flex flex-col justify-center gap-2 text-on-media px-6">
        {/* 피드는 슬라이드가 여럿이라 h1이 아니라 h2다 — 페이지의 h1은 진입 클립 이름을
          `/clip/[id]`가 화면 밖에 둔다. preflight가 제목 크기·굵기를 지워서 보이는 건 같다. */}
        <h2 className="truncate">{clip.name}</h2>
        <Link
          href={`/curator/${clip.user.id}`}
          className="inline-flex items-center gap-2"
        >
          <CuratorAvatar name={clip.user.name} seed={clip.user.id} />
          <span className="truncate">{clip.user.name}</span>
        </Link>
      </div>
      {isNear ? (
        <Player
          playerRef={playerRef}
          videoUrl={clip.videoUrl}
          currentMin={clip.startAt}
          currentMax={clip.endAt}
          shouldPlay={isActive}
          onDurationChange={() => {}}
          volume={volume}
          mute={isMuted}
        />
      ) : (
        <div className="aspect-video w-full" />
      )}

      <div className="flex flex-col justify-center text-on-media px-6 gap-2 ">
        <ClipChrome
          startAt={clip.startAt}
          endAt={clip.endAt}
          isMuted={isMuted}
          volume={volume}
          playerRef={playerRef}
          onToggleMute={handleToggleMute}
          onVolumeChange={handleVolumeChange}
        />
        <div>{actions}</div>
      </div>
    </div>
  );
}

export default ClipStage;
