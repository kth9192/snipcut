import React from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { useVideoStore } from "../stores/use-video-store";

interface useVideoHotkeysProps {
  ref: React.RefObject<HTMLVideoElement | null>;
  onOpenShortcutHelp?: () => void;
}

function useVideoHotkeys({ ref, onOpenShortcutHelp }: useVideoHotkeysProps) {
  const { currentMin, currentMax, setCurrentMin, setCurrentMax } =
    useVideoStore();

  useHotkeys("i", () => {
    const time = ref.current?.currentTime;
    if (time !== undefined && time < currentMax) {
      setCurrentMin(time);
    }
  });

  useHotkeys("o", () => {
    const time = ref.current?.currentTime;
    if (time !== undefined && time > currentMin) {
      setCurrentMax(time);

      if (ref.current) {
        ref.current.currentTime = time - 2;
      }
    }
  });

  useHotkeys("shift+slash", () => {
    onOpenShortcutHelp?.();
  });
}

export default useVideoHotkeys;
