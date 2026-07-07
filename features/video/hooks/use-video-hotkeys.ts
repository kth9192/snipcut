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
    const currentTime = ref.current?.currentTime;
    if (currentTime !== undefined && currentTime < currentMax) {
      setCurrentMin(currentTime);
    }
  });

  useHotkeys("o", () => {
    const currentTime = ref.current?.currentTime;
    if (currentTime !== undefined && currentTime > currentMin) {
      setCurrentMax(currentTime);

      if (ref.current) {
        ref.current.currentTime = Math.max(currentMin, currentTime - 2);
      }
    }
  });

  useHotkeys("shift+slash", () => {
    onOpenShortcutHelp?.();
  });
}

export default useVideoHotkeys;
