import { create } from "zustand";

interface TimeRangeState {
  rangeMin: number;
  rangeMax: number;
  fullLeng: number;
  setRangeMin: (min: number) => void;
  setRangeMax: (max: number) => void;
  setFullLeng: (leng: number) => void;
  reset: () => void;
}

const initialTimeRange = {
  rangeMin: 0,
  rangeMax: 0,
};

export const TimeRangeStore = create<TimeRangeState>((set) => ({
  rangeMin: 0,
  rangeMax: 0,
  fullLeng: 0,
  setRangeMin: (min) => set({ rangeMin: min }),
  setRangeMax: (max) => set({ rangeMax: max }),
  setFullLeng: (leng) => set({ fullLeng: leng }),
  reset: () => set(initialTimeRange),
}));
