import { systemStore } from "@/stores/systemStore";
import { useState, useEffect } from "react";

function useAlert() {
  const [visible, setVisible] = useState(false);
  const { toastVisible, setToastVisible } = systemStore((state) => state);

  useEffect(() => {
    setVisible(toastVisible);
  }, [toastVisible]);

  useEffect(() => {
    const timer = setTimeout(() => setToastVisible(false), 1500);
    return () => clearTimeout(timer);
  }, [visible]);

  return { visible };
}

export default useAlert;
