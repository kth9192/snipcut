"use client";
import React, { useEffect, useState } from "react";
import { convertIndicatorFormat } from "../../utils/time";

interface TimeReadoutProps {
  playerRef: React.RefObject<HTMLVideoElement | null>;
  currentMax: number;
}

// MM:SS는 초당 1회만 바뀌므로 마커(rAF)와 달리 250ms 폴링으로 충분.
// 매 틱 리렌더가 페이지로 번지지 않도록 별도 컴포넌트로 격리한다.
function TimeReadout({ playerRef, currentMax }: TimeReadoutProps) {
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      const el = playerRef.current;
      if (el) setCurrentTime(el.currentTime);
    }, 250);

    return () => clearInterval(id);
  }, [playerRef]);

  if (!currentMax) return null;

  return (
    <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
      {convertIndicatorFormat(currentTime)} /{" "}
      {convertIndicatorFormat(currentMax)}
    </span>
  );
}

export default TimeReadout;
