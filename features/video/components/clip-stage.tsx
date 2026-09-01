import React, { useState } from "react";
import ClipChrome from "./clip-chrome";
import Player from "./player";
import { ClipAuthor } from "../types/video";
import CuratorAvatar from "@/components/curator-avatar";

interface ClipStageProps {
  videoUrl: string;
  startAt: number;
  endAt: number;
  // 밖에서 들어오는 유일한 값. 단축키가 컨테이너에 하나여야 해서 소유가 위에 있다.
  playerRef: React.RefObject<HTMLVideoElement | null>;
  name: string;
  curator: ClipAuthor;
}

function ClipStage({
  videoUrl,
  startAt,
  endAt,
  playerRef,
  name,
  curator,
}: ClipStageProps) {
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

  // 1fr…auto…1fr이 위아래 레터박스 대칭과 스테이지 세로 중앙을 동시에 낸다.
  // min-h-fit은 짧은 화면에서 프레임이 자라게 한다 — 안 자라면 하단이 잘린다.
  return (
    <div className="grid grid-rows-[minmax(96px,1fr)_auto_minmax(96px,1fr)] mx-auto h-[60dvh] min-h-fit w-full max-w-120 overflow-hidden rounded-xl bg-stage">
      {/* 상단 레터박스 — 제목·큐레이터가 들어올 자리(피드 뼈대에서) */}
      <div className="flex flex-col justify-center gap-2 text-on-media px-6">
        <span className="truncate">{name}</span>
        <div className="space-x-2">
          <CuratorAvatar name={curator.name} seed={curator.id} />
          <span>{curator.name}</span>
        </div>
      </div>

      <Player
        videoUrl={videoUrl}
        currentMin={startAt}
        currentMax={endAt}
        onDurationChange={() => {}}
        playerRef={playerRef}
        volume={volume}
        mute={isMuted}
      />

      <ClipChrome
        playerRef={playerRef}
        startAt={startAt}
        endAt={endAt}
        isMuted={isMuted}
        volume={volume}
        onToggleMute={handleToggleMute}
        onVolumeChange={handleVolumeChange}
      />
    </div>
  );
}

export default ClipStage;
