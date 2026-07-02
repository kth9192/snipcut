import { useEffect, useRef } from "react";
import ReactPlayer from "react-player";

interface PlayerProps {
  videoUrl: string;
  currentMin: number;
  currentMax: number;
  onDurationChange: (duration: number) => void;
  loop?: boolean;
  playerRef?: React.RefObject<HTMLVideoElement | null>;
}

const Player = ({
  videoUrl,
  currentMin,
  currentMax,
  onDurationChange,
  playerRef,
  loop = true,
}: PlayerProps) => {
  const durationReported = useRef(false);
  const startedRef = useRef(false);
  const internalPlayerRef = useRef<HTMLVideoElement | null>(null);
  const ref = playerRef ?? internalPlayerRef;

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
        return;
      }

      // 구간 끝 도달 시 시작점으로 루프
      if (loop && currentMax > 0 && el.currentTime >= currentMax) {
        el.currentTime = currentMin;
      }
    }, 250);
    return () => clearInterval(id);
  }, [currentMin, currentMax, onDurationChange, ref, loop]);

  return (
    <div className="aspect-video relative pt-[56.25%] ">
      <div></div>
      <ReactPlayer
        className="absolute top-0 left-0"
        width="100%"
        height="100%"
        ref={ref}
        src={videoUrl}
        playing
        muted
        controls
      />
    </div>
  );
};

export default Player;
