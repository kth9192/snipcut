import { systemStore } from "@/stores/systemStore";
import { useEffect } from "react";

function useAlert() {
  const { toastVisible, hideToast } = systemStore((state) => state);

  useEffect(() => {
    if (!toastVisible) return;
    const timer = setTimeout(() => hideToast(), 1500);
    return () => clearTimeout(timer);
  }, [toastVisible, hideToast]);

  return { visible: toastVisible };
}

export default useAlert;
