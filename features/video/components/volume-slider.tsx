"use client";

import React from "react";
import { getTrackBackground, Range } from "react-range";

interface VolumeSliderProps {
  value: number;
  onChange: (value: number) => void;
  isMuted: boolean;
}

// getTrackBackground()는 문자열 보간만 하고 색을 파싱하지 않으므로 CSS 변수를
// 그대로 넣을 수 있다(slider.tsx의 2026-08-26 실측). 값이 하나라 색은 둘이다.
// 빈 쪽이 --border가 아니라 --input인 이유: 조작 요소의 경계는 3:1을 넘어야 한다
// (globals.css 주석). --border는 지면 대비가 1.3:1이라 볼륨 0에서 트랙이 묻힌다.
const COLORS = ["var(--foreground)", "var(--input)"];
const MUTED_COLORS = ["var(--muted-foreground)", "var(--input)"];

function VolumeSlider({ value, onChange, isMuted }: VolumeSliderProps) {
  return (
    <Range
      min={0}
      max={1}
      step={0.01}
      label="볼륢"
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
          className="size-3 rounded-full bg-foreground"
          style={thumbProps.style}
        />
      )}
    />
  );
}

export default VolumeSlider;
