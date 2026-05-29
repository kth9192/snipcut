import { systemStore } from "@/stores/systemStore";
import { useEffect } from "react";

function useAlert() {
  const { toastVisible, setToastVisible } = systemStore((state) => state);

  useEffect(() => {
    if (!toastVisible) return;
    const timer = setTimeout(() => setToastVisible(false), 1500);
    return () => clearTimeout(timer);
  }, [toastVisible, setToastVisible]);

  return { visible: toastVisible };
}

export default useAlert;
