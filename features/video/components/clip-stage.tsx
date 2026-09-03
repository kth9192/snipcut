"use client";

import CuratorAvatar from "@/components/curator-avatar";
import Link from "next/link";
import React, { useRef } from "react";
import useVideoHotkeys from "../hooks/use-video-hotkeys";
import { PublicClip } from "../types/video";
import ClipChrome from "./clip-chrome";
import Player from "./player";

type StageClip = Pick<
  PublicClip,
  "videoUrl" | "startAt" | "endAt" | "name" | "user"
>;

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
  useVideoHotkeys({ ref: playerRef, enabled: isActive });

  // 1fr…auto…1fr이 위아래 레터박스 대칭과 스테이지 세로 중앙을 동시에 낸다.
  // min-h-fit은 짧은 화면에서 프레임이 자라게 한다 — 안 자라면 하단이 잘린다.
  return (
    <div
      className={
        "grid grid-rows-[minmax(200px,1fr)_auto_minmax(200px,1fr)] flex-1 mx-auto min-h-fit w-full max-w-120 overflow-hidden rounded-xl bg-stage"
      }
    >
      {/* 상단 레터박스 */}
      <div className="flex flex-col justify-center gap-2 text-on-media px-6">
        <span className="truncate">{clip.name}</span>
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
