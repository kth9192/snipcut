"use client";

import { getTrackBackground, Range } from "react-range";

interface VolumeSliderProps {
  value: number;
  onChange: (value: number) => void;
  isMuted: boolean;
}

// 바탕이 영상 위 scrim이라 기준이 --on-media다. 지면 토큰(--foreground/--input)을
// 쓰면 어두운 바탕에 어두운 트랙이 되어 반대로 간다.
// ⚠️ 알파는 color-mix로 준다 — `var(--x)/25`는 Tailwind 문법이고 CSS가 아니다.
// getTrackBackground()는 파싱 없이 보간만 하므로 그대로 linear-gradient에 박히고,
// 색 하나가 무효면 그라디언트 전체가 무효라 트랙이 통째로 사라진다.
const EMPTY = "color-mix(in oklab, var(--on-media) 30%, transparent)";
const COLORS = ["var(--on-media)", EMPTY];
const MUTED_COLORS = [
  "color-mix(in oklab, var(--on-media) 55%, transparent)",
  EMPTY,
];

function VolumeSlider({ value, onChange, isMuted }: VolumeSliderProps) {
  return (
    <Range
      min={0}
      max={1}
      step={0.01}
      label="볼륨"
      values={[value]}
      onChange={([v]) => onChange(v)}
      renderTrack={({ props, children }) => (
        <div
          onMouseDown={props.onMouseDown}
          onTouchStart={props.onTouchStart}
          className="flex h-8 w-20 items-center"
        >
          <div
            ref={props.ref}
            className="h-1 w-full rounded-full"
            style={{
              background: getTrackBackground({
                values: [value],
                colors: isMuted ? MUTED_COLORS : COLORS,
                min: 0,
                max: 1,
              }),
            }}
          >
            {children}
          </div>
        </div>
      )}
      renderThumb={({ props: { key, ...thumbProps } }) => (
        <div
          key={key}
          {...thumbProps}
          // react-range는 0~1 값을 그대로 aria-valuenow로 낸다 — 「0.7」이 아니라 퍼센트로 읽힌다.
          aria-valuetext={`${Math.round(value * 100)}%${isMuted ? ", 음소거" : ""}`}
          className="size-3 rounded-full bg-on-media"
          style={thumbProps.style}
        />
      )}
    />
  );
}

export default VolumeSlider;
