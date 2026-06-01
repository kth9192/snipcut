"use client";

import { convertSliderFormat } from "@/features/video/utils/time";
import { Range, getTrackBackground } from "react-range";

interface InputRangeProps {
  max: number;
  values: number[];
  onChange: (value: number[]) => void;
}

function Slider({ max, values, onChange }: InputRangeProps) {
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
                  colors: ["#ccc", "#eb9898", "#ccc"],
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
        renderThumb={({ props, isDragged }) => {
          return (
            <div
              {...props}
              className="flex justify-center items-center size-5 bg-red-500 rounded-full"
              style={{
                ...props.style,

                boxShadow: "0px 2px 6px #AAA",
              }}
            >
              <span className="absolute mt-10 text-xs font-medium whitespace-nowrap">
                {convertSliderFormat(values[props.key])}
              </span>
            </div>
          );
        }}
      />
    </div>
  );
}

export default Slider;
