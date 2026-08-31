"use client";
import { Button } from "@/components/ui/button";
import { PauseIcon, PlayIcon, Volume2, VolumeOff } from "lucide-react";
import React from "react";
import ClipTimebar from "./clip-timebar";
import VolumeSlider from "./volume-slider";

interface ClipChromeProps {
  playerRef: React.RefObject<HTMLVideoElement | null>;
  startAt: number;
  endAt: number;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  onTogglePlaying: () => void;
  onToggleMute: () => void;
  onVolumeChange: (volume: number) => void;
}

// 영상 픽셀이 무엇이든 컨트롤이 읽히게 하는 건 이 그라디언트다 — clip-card가 같은
// 문제를 같은 방식으로 푼다. Player의 children 컨테이너가 pointer-events-none이라
// 이벤트는 여기서 한 번만 연다.
function ClipChrome({
  playerRef,
  isPlaying,
  startAt,
  endAt,
  isMuted,
  volume,
  onTogglePlaying,
  onToggleMute,
  onVolumeChange,
}: ClipChromeProps) {
  return (
    <div className="pointer-events-auto bg-linear-to-t from-scrim to-transparent px-2 pb-1 pt-10 text-on-media">
      <ClipTimebar playerRef={playerRef} startAt={startAt} endAt={endAt} />

      <div className="flex items-center gap-1">
        <Button
          variant={"ghost"}
          size="icon"
          onClick={onTogglePlaying}
          aria-label={isPlaying ? "정지" : "재생"}
          className="text-on-media hover:bg-on-media/15 hover:text-on-media"
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </Button>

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
