"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { convertIndicatorFormat } from "../../utils/time";

interface ClipTimebarProps {
  playerRef: React.RefObject<HTMLVideoElement | null>;
  startAt: number;
  endAt: number;
  labelRef?: React.RefObject<HTMLSpanElement | null>;
}

// 끝점은 사용자가 놓을 수 있는 값이 아니다 — player.tsx의 루프 폴링이
// currentTime >= endAt을 보는 순간 startAt으로 되감는다.
const EPS = 0.05;

const DRAG_SLOP = 3;

function ClipTimebar({
  playerRef,
  startAt,
  endAt,
  labelRef,
}: ClipTimebarProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  // 손잡이 래퍼 안에 사는 배지라 가로 위치는 공짜다 — 래퍼가 이미 움직인다.
  const badgeRef = useRef<HTMLDivElement | null>(null);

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
      if (thumbRef.current)
        thumbRef.current.style.transform = `translateX(${r * 100}%)`;
      const track = trackRef.current;
      if (!track) return;

      // 낭독용 값은 초 단위로만 갱신한다 — 매 프레임 쓰면 스크린리더가 밀린다.
      // 원본 절대초가 아니라 구간 안 경과초다. 사용자가 보는 축이 그거다.
      const sec = Math.round(r * span);
      if (track.getAttribute("aria-valuenow") !== String(sec)) {
        const cur = convertIndicatorFormat(sec);
        const text = `${cur} / ${convertIndicatorFormat(span)}`;

        track.setAttribute("aria-valuenow", String(sec));
        track.setAttribute("aria-valuetext", text);
        if (labelRef?.current) labelRef.current.textContent = text;
        // 배지는 경과만 — 전체 길이는 아래 고정 라벨이 이미 말한다.
        if (badgeRef.current) badgeRef.current.textContent = cur;
      }
    },
    [labelRef, span],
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
    // 터치엔 hover가 안 붙는다 — group-hover만으론 손가락 탐색에서 안 뜬다.
    if (badgeRef.current) badgeRef.current.style.opacity = "1";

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
    // "0"이 아니라 지운다 — 인라인을 남기면 클래스를 계속 이겨서, 마우스가
    // 아직 올라가 있어도 배지가 사라진다.
    if (badgeRef.current) badgeRef.current.style.opacity = "";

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
      // 재생 전 첫 상태의 값 문장. 이후는 `paint`가 초 단위로 직접 갱신한다.
      aria-valuetext={`${convertIndicatorFormat(0)} / ${convertIndicatorFormat(span)}`}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
      className="group relative flex h-8 w-full cursor-pointer touch-none items-center focus-visible:outline-2 focus-visible:outline-on-media"
    >
      <div
        className="bg-on-media/30 h-1 w-full overflow-hidden transition-transform group-hover:scale-y-[2] group-focus-visible:scale-y-[2]"
        aria-hidden="true"
      >
        <div
          ref={fillRef}
          className="bg-on-media w-full h-full origin-left "
          style={{ transform: "scaleX(0)" }}
        ></div>
      </div>
      <div
        ref={thumbRef}
        className="pointer-events-none absolute inset-x-0 top-1/2 h-0"
        style={{ transform: "translateX(0)" }}
      >
        <div className="bg-on-media absolute left-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform group-hover:scale-125" />
        {/* 탐색 중에만 뜨는 미리보기다. 슬라이더가 aria-valuetext로 같은 값을
            이미 낭독하므로 aria-hidden이 아니면 두 번 읽힌다. */}
        <div
          ref={badgeRef}
          aria-hidden="true"
          className="bg-scrim text-on-media absolute bottom-2 left-0 -translate-x-1/2 rounded px-1.5 py-0.5 text-xs tabular-nums opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          0:00
        </div>
      </div>
    </div>
  );
}

export default ClipTimebar;
