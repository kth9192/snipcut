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

  useHotkeys("space", (event) => {
    event.preventDefault();
    ref.current?.paused ? ref.current.play() : ref.current?.pause();
  });

  useHotkeys("left", (event) => {
    event.preventDefault();
    const el = ref.current;
    if (!el) return;
    el.currentTime = Math.max(0, el.currentTime - 10);
  });

  useHotkeys("right", (event) => {
    event.preventDefault();
    const el = ref.current;
    if (!el || !el.duration) return;
    el.currentTime = Math.min(el.duration, el.currentTime + 10);
  });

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
