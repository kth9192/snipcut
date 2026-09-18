import { create } from "zustand";

interface VideoState {
  clipId?: number;
  videoUrl: string;
  title: string;
  currentMin: number;
  currentMax: number;
  fullLeng: number;
}

interface VideoAction {
  setCurrentMin: (min: number) => void;
  setCurrentMax: (max: number) => void;
  setFullLeng: (leng: number) => void;
  setVideoUrl: (url: string) => void;
  setVideoTitle: (name: string) => void;
  setClipId: (id: number) => void;
  reset: () => void;
}

const initialVideoState: VideoState = {
  clipId: undefined,
  currentMin: 0,
  currentMax: 0,
  fullLeng: 0,
  title: "",
  videoUrl: "",
};

export const useVideoStore = create<VideoState & VideoAction>()((set) => ({
  ...initialVideoState,
  setClipId: (id: number) => set({ clipId: id }),
  setCurrentMin: (min: number) => set({ currentMin: min }),
  setCurrentMax: (max: number) => set({ currentMax: max }),
  setFullLeng: (leng: number) => set({ fullLeng: leng }),
  setVideoUrl: (url: string) => set({ videoUrl: url }),
  setVideoTitle: (name: string) => set({ title: name }),
  reset: () => set(initialVideoState),
}));
