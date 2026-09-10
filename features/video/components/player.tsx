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
  shouldPlay?: boolean;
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
  shouldPlay = true,
}: PlayerProps) => {
  const durationReported = useRef(false);
  const startedRef = useRef(false);
  const internalPlayerRef = useRef<HTMLVideoElement | null>(null);
  const ref = playerRef ?? internalPlayerRef;
  const currentMinRef = useRef(currentMin);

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

  // 되감기용 참조값. deps에 currentMin을 넣으면 홈에서 구간을 드래그할 때마다
  // 아래 effect가 돌아 편집 중인 영상을 강제 재생한다 — 신호가 아니라 참조값이다.
  useEffect(() => {
    currentMinRef.current = currentMin;
  }, [currentMin]);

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

      // 최초 1회: 시작점으로 이동. 재생 여부는 shouldPlay가 정한다.
      // 이동은 이웃에서도 해야 그 지점이 미리 버퍼링된다 — ±1의 요점이 이것이다.
      if (!startedRef.current) {
        startedRef.current = true;

        if ((currentMin ?? 0) > 0) el.currentTime = currentMin;
        if (shouldPlay) el.play().catch(() => {});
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
  }, [currentMin, currentMax, onDurationChange, ref, loop, shouldPlay]);

  // shouldPlay는 「지금 재생돼야 하는가」 신호다. react-player에 playing으로 넘기면
  // 라이브러리 내부의 의존성 없는 effect가 매 렌더 재주장해 수동 정지를 덮는다(R4).
  // 여기선 엣지에서만 실행되므로 사용자가 손으로 세운 건 그대로 선다.
  useEffect(() => {
    const el = ref.current;
    if (!el || !el.duration) return;

    if (shouldPlay) {
      el.currentTime = currentMinRef.current ?? 0;
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [shouldPlay, ref]);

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
    <div className="relative aspect-video w-full">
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
        }}
        onPause={() => {
          setIsPlaying(false);
        }}
      />

      {/* 영상 자체가 컨트롤러다 — 크롬에 재생 버튼이 없으므로 이름은 여기 하나뿐이다 */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? "정지" : "재생"}
        className="absolute inset-0 z-10 flex items-center justify-center bg-transparent transition-colors hover:bg-scrim/25"
      >
        {!isPlaying && (
          <span className="grid size-16 place-items-center rounded-full bg-scrim">
            <Play className="size-8 fill-on-media text-on-media" />
          </span>
        )}
      </button>
    </div>
  );
};

export default Player;
