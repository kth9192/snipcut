"use client";

import { convertSliderFormat } from "@/features/video/utils/time";
import { cn } from "cn";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Range, getTrackBackground } from "react-range";

interface InputRangeProps {
  max: number;
  values: number[];
  onChange: (value: number[]) => void;
  loop?: boolean;
}

// `getTrackBackground()`가 문자열 보간만 하고 색을 파싱하지 않으므로 CSS 변수를
// 그대로 넣을 수 있다(실측 2026-08-26). research.md 「예외 3곳」에서 이 항목이 빠진다.
// 선택 구간이 신호를 지고, 바깥 트랙은 장식이라 --border로 충분하다.
const ACTIVE_COLORS = ["var(--border)", "var(--primary)", "var(--border)"];
const IDEL_COLORS = [
  "var(--border)",
  "var(--muted-foreground)",
  "var(--border)",
];

function Slider({ max, values, onChange, loop = true }: InputRangeProps) {
  // 영상을 불러오기 전(`max` 0)에는 고를 구간이 없다. 숨기지 않고 흐리게 둬서 영상이
  // 들어올 때 자리가 덜컥이지 않게 하고, 「0초」 라벨은 거짓 정보라 감춘다.
  const disabled = !max;

  // 두 썸이 가까우면 라벨이 겹친다(2시간 영상의 30초 구간은 트랙의 0.4%). 그때는 썸
  // 라벨을 감추고 가운데에 「시작 – 끝」 하나를 낸다. 가까움은 글자 수가 아니라 그려진
  // 폭으로 잰다 — 「5초」와 「1시간 56분 20초」는 폭이 네 배 넘게 다르다.
  // 감춘 라벨은 `invisible`이라 폭을 계속 잴 수 있다.
  const wrapperRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mergedRef = useRef<HTMLSpanElement>(null);
  const [merged, setMerged] = useState<{ left: number; top: number } | null>(
    null,
  );

  const measure = useCallback(() => {
    const wrapper = wrapperRef.current;
    const [a, b] = labelRefs.current;
    const combined = mergedRef.current;
    if (!wrapper || !a || !b || !combined) return setMerged(null);

    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    // 8px는 두 라벨이 붙어 한 덩어리로 읽히지 않을 최소 틈이다.
    if (ra.right + 8 <= rb.left) return setMerged(null);

    const box = wrapper.getBoundingClientRect();
    const width = combined.offsetWidth;
    const center = (ra.left + ra.width / 2 + rb.left + rb.width / 2) / 2;
    // 트랙 양 끝에서 넘치지 않게 트랙 안으로 민다.
    const left = Math.min(
      Math.max(center - box.left - width / 2, 0),
      Math.max(box.width - width, 0),
    );
    setMerged({ left, top: ra.top - box.top });
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [measure, values, max]);

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const observer = new ResizeObserver(measure);
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, [measure]);

  return (
    <div
      ref={wrapperRef}
      className={`relative flex flex-wrap justify-center items-center w-full h-8 ${disabled ? "opacity-40" : ""}`}
    >
      <Range
        min={max ? 0 : -1}
        max={max}
        values={values}
        onChange={onChange}
        disabled={disabled}
        renderTrack={({ props, children }) => (
          <div
            onMouseDown={props.onMouseDown}
            onTouchStart={props.onTouchStart}
            className="w-full flex h-9"
            style={{
              ...props.style,
              height: "36px",
              display: "flex",
              width: "100%",
            }}
          >
            <div
              ref={props.ref}
              className="w-full h-1.25 rounded-sm"
              style={{
                background: getTrackBackground({
                  values,
                  colors: loop ? ACTIVE_COLORS : IDEL_COLORS,
                  min: 0,
                  max: max,
                }),
                alignSelf: "center",
              }}
            >
              {children}
            </div>
          </div>
        )}
        renderThumb={({ props: { key, ...thumbProps } }) => {
          return (
            <div
              key={key}
              {...thumbProps}
              // react-range의 `label` 기본값은 두 썸 모두 "Accessibility label"이다
              // (1.10.0). 썸마다 이름을 다르게 주고, 값은 화면 라벨과 같은 말로 읽힌다.
              aria-label={key === 0 ? "구간 시작" : "구간 끝"}
              aria-valuetext={convertSliderFormat(values[key as number], {
                withSeconds: true,
              })}
              // `disabled`면 react-range는 tabIndex만 빼고 aria-disabled는 안 붙인다(1.10.0).
              aria-disabled={disabled || undefined}
              className="flex justify-center items-center size-5 bg-primary rounded-full"
              style={{
                ...thumbProps.style,
                boxShadow:
                  "0 2px 6px color-mix(in oklch, var(--foreground) 22%, transparent)",
              }}
            >
              {!disabled && (
                <span
                  ref={(el) => {
                    labelRefs.current[key as number] = el;
                  }}
                  className={cn(
                    "absolute mt-10 text-xs font-medium tabular-nums whitespace-nowrap",
                    merged && "invisible",
                  )}
                >
                  {convertSliderFormat(values[key as number], {
                    withSeconds: true,
                  })}
                </span>
              )}
            </div>
          );
        }}
      />
      {!disabled && (
        // 낭독은 썸의 `aria-valuetext`가 맡으므로 이 라벨은 화면용이다.
        <span
          ref={mergedRef}
          aria-hidden="true"
          className={cn(
            "absolute left-0 top-0 text-xs font-medium tabular-nums whitespace-nowrap",
            !merged && "invisible",
          )}
          style={merged ? { left: merged.left, top: merged.top } : undefined}
        >
          {/* 두 썸이 같은 값이면 「3분 – 3분」이 되므로 하나만 쓴다 */}
          {values[0] === values[1]
            ? convertSliderFormat(values[0], { withSeconds: true })
            : `${convertSliderFormat(values[0], { withSeconds: true })} – ${convertSliderFormat(values[1], { withSeconds: true })}`}
        </span>
      )}
    </div>
  );
}

export default Slider;
