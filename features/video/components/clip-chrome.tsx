"use client";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeOff } from "lucide-react";
import React from "react";
import ClipTimebar from "./clip-timebar";
import VolumeSlider from "./volume-slider";

interface ClipChromeProps {
  playerRef: React.RefObject<HTMLVideoElement | null>;
  startAt: number;
  endAt: number;
  isMuted: boolean;
  volume: number;
  onToggleMute: () => void;
  onVolumeChange: (volume: number) => void;
}

// 하단 레터박스 행을 채운다. 스테이지 위에 아무것도 안 얹는 게 이 배치의 이유라
// 그라디언트도 z 순서도 필요 없다 — 겹칠 수가 없다.
function ClipChrome({
  playerRef,
  startAt,
  endAt,
  isMuted,
  volume,
  onToggleMute,
  onVolumeChange,
}: ClipChromeProps) {
  return (
    <div className="flex flex-col justify-center gap-3 px-4 text-on-media">
      <ClipTimebar playerRef={playerRef} startAt={startAt} endAt={endAt} />

      <div className="flex justify-end items-center gap-1">
        <Button
          variant={"ghost"}
          size="icon"
          onClick={onToggleMute}
          aria-label={isMuted ? "음소거 해제" : "음소거"}
          aria-pressed={isMuted}
          className="text-on-media hover:bg-on-media/15 hover:text-on-media"
        >
          {isMuted ? <VolumeOff /> : <Volume2 />}
        </Button>

        <VolumeSlider
          value={volume}
          onChange={onVolumeChange}
          isMuted={isMuted}
        />
      </div>
    </div>
  );
}

export default ClipChrome;
