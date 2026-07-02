"use client";

import { convertSliderFormat } from "@/features/video/utils/time";
import { Range, getTrackBackground } from "react-range";

interface InputRangeProps {
  max: number;
  values: number[];
  onChange: (value: number[]) => void;
  loop?: boolean;
}

const ACTIVE_COLORS = ["#dadad3", "#e60023", "#dadad3"];
const IDEL_COLORS = ["#dadad3", "#9ca3af", "#dadad3"];

function Slider({ max, values, onChange, loop = true }: InputRangeProps) {
  return (
    <div className="flex flex-wrap justify-center items-center w-full h-8">
      <Range
        min={max ? 0 : -1}
        max={max}
        values={values}
        onChange={onChange}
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
              className="flex justify-center items-center size-5 bg-primary rounded-full"
              style={{
                ...thumbProps.style,
                boxShadow: "0px 2px 6px #AAA",
              }}
            >
              <span className="absolute mt-10 text-xs font-medium whitespace-nowrap">
                {convertSliderFormat(values[key as number])}
              </span>
            </div>
          );
        }}
      />
    </div>
  );
}

export default Slider;
