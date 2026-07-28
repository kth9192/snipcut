import { create } from "zustand";

interface useSystemStoreState {
  toastVisible: boolean;
  toastMsg: React.ReactNode;
}

interface useSystemStoreAction {
  showToast: (msg: React.ReactNode) => void;
  hideToast: () => void;
  reset: () => void;
}

type useSystemStoreType = useSystemStoreState & useSystemStoreAction;

const initState = {
  toastVisible: false,
  toastMsg: "",
};

export const useSystemStore = create<useSystemStoreType>()((set) => ({
  ...initState,
  showToast: (msg: React.ReactNode) =>
    set({ toastVisible: true, toastMsg: msg }),
  hideToast: () => set({ toastVisible: false, toastMsg: "" }),
  reset: () => {
    set({ ...initState });
  },
}));
