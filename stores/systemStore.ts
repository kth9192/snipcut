import { create } from "zustand";

interface SystemStoreState {
  toastVisible: boolean;
  toastMsg: React.ReactNode;
}

interface SystemStoreAction {
  showToast: (msg: React.ReactNode) => void;
  hideToast: () => void;
  reset: () => void;
}

type SystemStoreType = SystemStoreState & SystemStoreAction;

const initState = {
  toastVisible: false,
  toastMsg: "",
};

export const systemStore = create<SystemStoreType>()((set) => ({
  ...initState,
  showToast: (msg: React.ReactNode) =>
    set({ toastVisible: true, toastMsg: msg }),
  hideToast: () => set({ toastVisible: false, toastMsg: "" }),
  reset: () => {
    set({ ...initState });
  },
}));
