import React from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { useVideoStore } from "../stores/use-video-store";

interface useVideoHotkeysProps {
  ref: React.RefObject<HTMLVideoElement | null>;
  editable?: boolean;
  onOpenShortcutHelp?: () => void;
}

function useVideoHotkeys({
  ref,
  editable = false,
  onOpenShortcutHelp,
}: useVideoHotkeysProps) {
  const { currentMin, currentMax, setCurrentMin, setCurrentMax } =
    useVideoStore();

  useHotkeys("space", (event) => {
    event.preventDefault();
    ref.current?.paused ? ref.current.play() : ref.current?.pause();
  });

  useHotkeys("left", (event) => {
    if (!editable) return;

    event.preventDefault();
    const el = ref.current;
    if (!el) return;

    el.currentTime = Math.max(currentMin, el.currentTime - 10);
  });

  useHotkeys("right", (event) => {
    if (!editable) return;

    event.preventDefault();
    const el = ref.current;
    if (!el) return;

    el.currentTime = Math.min(currentMax, el.currentTime + 10);
  });

  useHotkeys("i", () => {
    if (!editable) return;

    const currentTime = ref.current?.currentTime;
    if (currentTime !== undefined && currentTime < currentMax) {
      setCurrentMin(currentTime);
    }
  });

  useHotkeys("o", () => {
    if (!editable) return;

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
