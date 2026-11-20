"use client";

import { cn } from "cn";
import { getTrackBackground, Range } from "react-range";

interface VolumeSliderProps {
  value: number;
  onChange: (value: number) => void;
  isMuted: boolean;
  // `media`는 영상 위 scrim(상세), `surface`는 카드 지면(홈 편집기)이다.
  tone?: "media" | "surface";
}

// 바탕이 영상 위 scrim이면 기준이 --on-media다. 지면 토큰(--foreground/--input)을
// 쓰면 어두운 바탕에 어두운 트랙이 되어 반대로 간다. 편집기는 반대로 밝은 카드 위라
// 지면 토큰을 쓴다 — 채움은 --foreground로 두고 --primary를 쓰지 않는다. 바로 아래
// 구간 슬라이더의 레드가 「고른 구간」이라는 신호를 지고 있어서, 볼륨까지 레드면 둘이 다툰다.
// ⚠️ 알파는 color-mix로 준다 — `var(--x)/25`는 Tailwind 문법이고 CSS가 아니다.
// getTrackBackground()는 파싱 없이 보간만 하므로 그대로 linear-gradient에 박히고,
// 색 하나가 무효면 그라디언트 전체가 무효라 트랙이 통째로 사라진다.
const TONES = {
  media: {
    colors: [
      "var(--on-media)",
      "color-mix(in oklab, var(--on-media) 30%, transparent)",
    ],
    mutedColors: [
      "color-mix(in oklab, var(--on-media) 55%, transparent)",
      "color-mix(in oklab, var(--on-media) 30%, transparent)",
    ],
    thumb: "bg-on-media",
  },
  surface: {
    colors: ["var(--foreground)", "var(--border)"],
    mutedColors: ["var(--muted-foreground)", "var(--border)"],
    thumb: "bg-foreground",
  },
} as const;

function VolumeSlider({
  value,
  onChange,
  isMuted,
  tone = "media",
}: VolumeSliderProps) {
  const palette = TONES[tone];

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
                colors: [...(isMuted ? palette.mutedColors : palette.colors)],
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
          className={cn("size-3 rounded-full", palette.thumb)}
          style={thumbProps.style}
        />
      )}
    />
  );
}

export default VolumeSlider;
