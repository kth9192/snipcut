"use client";

import { convertSliderFormat } from "@/features/video/utils/time";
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

  return (
    <div
      className={`flex flex-wrap justify-center items-center w-full h-8 ${disabled ? "opacity-40" : ""}`}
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
                <span className="absolute mt-10 text-xs font-medium tabular-nums whitespace-nowrap">
                  {convertSliderFormat(values[key as number], {
                    withSeconds: true,
                  })}
                </span>
              )}
            </div>
          );
        }}
      />
    </div>
  );
}

export default Slider;
