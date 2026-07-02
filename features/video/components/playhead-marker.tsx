"use client";
import { ChevronDown } from "lucide-react";
import React, { useEffect, useRef } from "react";

interface PlayheadMarkerProps {
  playerRef: React.RefObject<HTMLVideoElement | null>;
  max: number;
}

function PlayheadMarker({ playerRef, max }: PlayheadMarkerProps) {
  const [currentTime, setCurrentTime] = React.useState(0);

  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const tick = () => {
      const el = playerRef.current;

      if (el) setCurrentTime(el.currentTime);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [playerRef]);

  if (!max) return null;

  const percent = Math.min(100, Math.max(0, (currentTime / max) * 100));

  return (
    <div
      className="pointer-events-none absolute top-0 -translate-x-1/2 -translate-y-2"
      style={{ left: `${percent}%` }}
    >
      <div className="mx-auto size-0 border-x-6 border-t-8 border-x-transparent border-t-foreground" />
    </div>
  );
}

export default PlayheadMarker;
