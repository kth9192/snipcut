"use client";

import { useEffect } from "react";
import Toast from "./Toast";
import { useSystemStore } from "@/stores/systemStore";

const AUTO_DISMISS_MS = 1500;

function GlobalToast() {
  const { toastVisible, toastMsg, hideToast } = useSystemStore();

  useEffect(() => {
    if (!toastVisible) return;
    const timer = setTimeout(hideToast, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [toastVisible, hideToast]);

  return toastVisible ? <Toast toastMsg={toastMsg} /> : null;
}

export default GlobalToast;
