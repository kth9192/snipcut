"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { convertIndicatorFormat } from "../utils/time";

interface ClipTimebarProps {
  playerRef: React.RefObject<HTMLVideoElement | null>;
  startAt: number;
  endAt: number;
}

// 끝점은 사용자가 놓을 수 있는 값이 아니다 — player.tsx의 루프 폴링이
// currentTime >= endAt을 보는 순간 startAt으로 되감는다.
const EPS = 0.05;

const DRAG_SLOP = 3;

function ClipTimebar({ playerRef, startAt, endAt }: ClipTimebarProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const timeRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);

  const [sec, setSec] = useState<number>(0);

  // 드래그 여부는 state가 아니라 ref다 — state로 두면 드래그 시작·종료마다
  // 리렌더가 나고, 이 컴포넌트가 rAF로 사는 이유가 그걸 피하려는 것이다.
  const draggingRef = useRef(false);
  const downXRef = useRef(0);
  // 3상태다. null = 아직 드래그로 세우지 않음 / true = 세웠고 원래 재생 중이었음.
  // false를 「아직 안 세움」과 겸하게 두면 정지 상태에서 끈 뒤 재생이 켜진다.
  const resumeRef = useRef<boolean | null>(null);

  const span = endAt - startAt;

  const paint = useCallback(
    (r: number) => {
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${r})`;
      const track = trackRef.current;
      if (!track) return;

      const bedge = timeRef.current;

      const thumb = thumbRef.current;

      if (bedge && thumb) {
        const width = track?.clientWidth;
        const bedgeWidth = bedge.offsetWidth;

        const thumbWidth = thumb?.offsetWidth;

        //배지 중심을 진행 위치에 맞추고 양끝에서 잘리지 않게 제한
        const bedgeX = Math.max(
          0,
          Math.min(r * width - bedgeWidth / 2, width - bedgeWidth),
        );
        const thumbX = Math.max(
          0,
          Math.min(r * width - thumbWidth / 2, width - thumbWidth),
        );

        bedge.style.transform = `translateX(${bedgeX}px)`;
        thumb.style.transform = `translateX(${thumbX}px)`;
      }

      // 낭독용 값은 초 단위로만 갱신한다 — 매 프레임 쓰면 스크린리더가 밀린다.
      // 원본 절대초가 아니라 구간 안 경과초다. 사용자가 보는 축이 그거다.
      const nextSec = Math.round(r * span);
      if (track.getAttribute("aria-valuenow") !== String(nextSec)) {
        track.setAttribute("aria-valuenow", String(nextSec));
        track.setAttribute(
          "aria-valuetext",
          `${convertIndicatorFormat(nextSec + startAt)} / ${convertIndicatorFormat(endAt)}`,
        );
        setSec(nextSec);
      }
    },
    [endAt, span, startAt],
  );

  useEffect(() => {
    let raf = 0;

    const tick = () => {
      const el = playerRef.current;
      // 드래그 중엔 손이 정본이다 — 안 멈추면 손가락과 재생 헤드가 서로 민다.
      if (
        !draggingRef.current &&
        el &&
        span > 0 &&
        Number.isFinite(el.currentTime)
      ) {
        paint(Math.min(1, Math.max(0, (el.currentTime - startAt) / span)));
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playerRef, startAt, span, paint]);

  const seekTo = (clientX: number) => {
    const track = trackRef.current;
    const el = playerRef.current;

    if (!track || !el || span <= 0) return;

    const rect = track.getBoundingClientRect();

    const r = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    el.currentTime = Math.min(startAt + r * span, endAt - EPS);
    paint(r); // rAF가 멈춰 있으니 여기서 직접 그린다
  };

  // 드래그 중엔 세운다. player.tsx의 루프 폴링이 !el.paused로 가드돼 있어서
  // 이 한 곳이 「손은 끝에 있는데 재생만 처음으로 되감기는」 desync까지 막는다.
  // 세우는 시점이 pointerdown이 아니라 「실제로 움직였을 때」인 이유는 N2다 —
  // 단순 클릭 seek에서 pause/play 왕복이 생기면 오디오가 끊긴다.
  const pauseForDrag = () => {
    if (resumeRef.current !== null) return;

    const el = playerRef.current;
    resumeRef.current = !!el && !el.paused;
    el?.pause();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    downXRef.current = e.clientX;

    e.currentTarget.setPointerCapture(e.pointerId);
    seekTo(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;

    if (Math.abs(e.clientX - downXRef.current) > DRAG_SLOP) pauseForDrag();
    seekTo(e.clientX);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    // pointercancel은 이미 해제된 포인터로 들어올 수 있다. 여기서 던지면
    // 아래 재개가 통째로 날아가 영상이 정지한 채 남는다.
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);

    // pointerup은 사용자 제스처 안이라 unmuted play()도 거부되지 않는다.
    if (resumeRef.current) playerRef.current?.play().catch(() => {});
    resumeRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const el = playerRef.current;
    if (!el) return;

    const step = e.shiftKey ? 5 : 1;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      // clamp를 endAt으로 두면 그게 안전장치가 아니라 루프의 트리거가 된다(S4).
      el.currentTime = Math.min(endAt - EPS, el.currentTime + step);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      el.currentTime = Math.max(startAt, el.currentTime - step);
    }
  };

  return (
    <div
      ref={trackRef}
      role="slider"
      aria-label="재생 위치"
      aria-valuemin={0}
      aria-valuemax={span}
      aria-valuenow={0}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
      className="pointer-events-auto flex  h-6 relative cursor-pointer touch-none items-center focus-visible:outline-2 focus-visible:outline-on-media"
    >
      <div
        className="bg-on-media/25 w-full h-1.5 relative overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <div
          ref={fillRef}
          className="bg-primary w-full h-full origin-left "
          style={{ transform: "scaleX(0)" }}
        ></div>
      </div>
      <div
        ref={thumbRef}
        className="pointer-events-auto absolute size-4 rounded-full left-0 bg-primary"
      />

      <div
        ref={timeRef}
        className="absolute px-1 py-0.5 rounded bg-scrim font-semibold text-xs text-primary-foreground tabular-nums bottom-6 z-20"
      >
        {convertIndicatorFormat(sec + startAt)}
      </div>
    </div>
  );
}

export default ClipTimebar;
