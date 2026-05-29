import { create } from "zustand";

interface VideoState {
  videoId?: number;
  videoUrl: string;
  title: string;
  currentMin: number;
  currentMax: number;
  setCurrentMin: (min: number) => void;
  setCurrentMax: (max: number) => void;
  setVideoUrl: (url: string) => void;
  setVideoTitle: (name: string) => void;
  setVideoId: (id: number) => void;
  reset: () => void;
}

const initialVideoTime = {
  videoId: undefined,
  currentMin: 0,
  currentMax: 0,
};

export const videoStore = create<VideoState>((set) => ({
  videoId: undefined,
  currentMin: 0,
  currentMax: 0,
  videoUrl: "",
  title: "",
  setVideoId: (id: number) => set({ videoId: id }),
  setCurrentMin: (min: number) => set({ currentMin: min }),
  setCurrentMax: (max: number) => set({ currentMax: max }),
  setVideoUrl: (url: string) => set({ videoUrl: url }),
  setVideoTitle: (name: string) => set({ title: name }),
  reset: () => set(initialVideoTime),
}));
