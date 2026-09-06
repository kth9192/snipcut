import { cn } from "@/lib/utils";
import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import ReactPlayer from "react-player";

interface PlayerProps {
  videoUrl: string;
  currentMin: number;
  currentMax: number;
  onDurationChange: (duration: number) => void;
  loop?: boolean;
  mute?: boolean;
  playerRef?: React.RefObject<HTMLVideoElement | null>;
  volume?: number;
  onPlayingChange?: (playing: boolean) => void;
  children?: React.ReactNode;
  className?: string;
}

const Player = ({
  videoUrl,
  currentMin,
  currentMax,
  onDurationChange,
  playerRef,
  mute = true,
  loop = true,
  volume = 1,
  onPlayingChange,
  children,
  className,
}: PlayerProps) => {
  const durationReported = useRef(false);
  const startedRef = useRef(false);
  const internalPlayerRef = useRef<HTMLVideoElement | null>(null);
  const ref = playerRef ?? internalPlayerRef;

  // 재생 상태는 play/pause 이벤트로만 채우는 아이콘용 거울. 구동은 ref로 직접.
  const [isPlaying, setIsPlaying] = useState(false);

  // src 변경 시 시작점/duration 보고 상태 초기화
  useEffect(() => {
    durationReported.current = false;
    startedRef.current = false;
  }, [videoUrl]);

  // currentMin 변경 시 즉시 시작점으로 이동 (setter가 로드 전이면 내부적으로 큐잉됨)
  useEffect(() => {
    const el = ref.current;
    if (el) el.currentTime = currentMin ?? 0;
  }, [currentMin, ref]);

  // 폴링으로 시작점 보정 + 구간 반복 + duration 보고.
  // react-player v3(youtube-video-element)의 timeupdate 이벤트는 비신뢰적이라
  // 요소의 currentTime/duration getter를 직접 읽는다(YT api 준비 후 정상 동작).
  useEffect(() => {
    const id = setInterval(() => {
      const el = ref.current;
      if (!el || !el.duration) return; // api 준비 전

      if (!durationReported.current) {
        durationReported.current = true;
        onDurationChange(el.duration);
      }

      // 최초 1회: 시작점으로 이동
      if (!startedRef.current) {
        startedRef.current = true;

        if ((currentMin ?? 0) > 0) el.currentTime = currentMin;

        el.play().catch(() => {});
        return;
      }

      // 구간 끝 도달 시 시작점으로 루프
      if (
        loop &&
        currentMax > 0 &&
        el.currentTime >= currentMax &&
        !el.paused
      ) {
        el.currentTime = currentMin;
      }
    }, 250);
    return () => clearInterval(id);
  }, [currentMin, currentMax, onDurationChange, ref, loop]);

  const togglePlay = () => {
    const el = ref.current;

    if (!el) return;

    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  return (
    <div
      className={cn(
        "relative aspect-video w-full overflow-hidden rounded-lg ",
        className,
      )}
    >
      <ReactPlayer
        className="absolute inset-0 h-full w-full pointer-events-none"
        width="100%"
        height="100%"
        ref={ref}
        src={videoUrl}
        muted={mute}
        volume={volume}
        controls={false}
        onPlay={() => {
          setIsPlaying(true);
          onPlayingChange?.(true);
        }}
        onPause={() => {
          setIsPlaying(false);
          onPlayingChange?.(false);
        }}
      />

      <button
        type="button"
        onClick={togglePlay}
        className="absolute inset-0 z-10 flex items-center justify-center bg-transparent transition-colors hover:bg-scrim/25"
      >
        {!isPlaying && (
          <span className="grid size-16 place-items-center rounded-full bg-scrim">
            <Play className="size-8 fill-on-media text-on-media" />
          </span>
        )}
      </button>
      <div className="absolute inset-x-0 z-20 bottom-0 pointer-events-none">
        {children}
      </div>
    </div>
  );
};

export default Player;
