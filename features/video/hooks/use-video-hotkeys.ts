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
      console.log("hotkey I: set min", time);
    } else {
      console.log("hotkey I: skipped", { time, currentMax });
    }
  });

  useHotkeys("o", () => {
    const time = ref.current?.currentTime;
    if (time !== undefined && time > currentMin) {
      setCurrentMax(time);
      console.log("hotkey O: set max", time);
    } else {
      console.log("hotkey O: skipped", { time, currentMin });
    }
  });

  useHotkeys("shift+slash", (event) => {
    console.log("hotkey ? pressed");
    onOpenShortcutHelp?.();
  });
}

export default useVideoHotkeys;
