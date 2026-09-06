import React, { useState } from "react";
import Player from "./player";
import ClipTimebar from "./clip-timebar";
import { Button } from "@/components/ui/button";
import { PauseIcon, PlayIcon, Volume2, VolumeOff } from "lucide-react";
import VolumeSlider from "./volume-slider";

interface ClipStageProps {
  videoUrl: string;
  startAt: number;
  endAt: number;
  // 밖에서 들어오는 유일한 값. 단축키가 컨테이너에 하나여야 해서 소유가 위에 있다.
  playerRef: React.RefObject<HTMLVideoElement | null>;
}

function ClipStage({ videoUrl, startAt, endAt, playerRef }: ClipStageProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  // 첫 재생은 반드시 muted다 — 제스처 없는 play()를 브라우저가 unmuted면 거부하고,
  // player.tsx의 .catch(() => {})가 그 거부를 삼켜 조용히 안 뜬다.
  const [isMuted, setIsMuted] = useState(true);

  const handleTogglePlaying = () => {
    const el = playerRef.current;

    if (!el) return;

    el.paused ? el.play() : el.pause();
  };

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

  return (
    <div className="flex flex-col  ">
      <Player
        videoUrl={videoUrl}
        currentMin={startAt}
        currentMax={endAt}
        onDurationChange={() => {}}
        playerRef={playerRef}
        volume={volume}
        mute={isMuted}
        onPlayingChange={setIsPlaying}
        className="rounded-b-none"
      >
        <ClipTimebar playerRef={playerRef} startAt={startAt} endAt={endAt} />
      </Player>

      <div className="flex items-center gap-1 px-2 py-2">
        <Button
          variant={"ghost"}
          size="icon"
          onClick={handleTogglePlaying}
          aria-label={isPlaying ? "정지" : "재생"}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </Button>

        <Button
          variant={"ghost"}
          size={"icon"}
          onClick={handleToggleMute}
          aria-label={isMuted ? "음소거 해제" : "음소거"}
          aria-pressed={isMuted}
        >
          {isMuted ? <VolumeOff /> : <Volume2 />}
        </Button>

        <VolumeSlider
          value={volume}
          onChange={handleVolumeChange}
          isMuted={isMuted}
        />
      </div>
    </div>
  );
}

export default ClipStage;
