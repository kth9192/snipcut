import { create } from "zustand";

interface SystemState {
  toastVisible: boolean;
  setToastVisible: (isShow: boolean) => void;
}

export const systemStore = create<SystemState>()((set) => ({
  toastVisible: false,
  setToastVisible: (isShow: boolean) => set({ toastVisible: isShow }),
}));
