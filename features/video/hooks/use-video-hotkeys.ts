import React from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { useVideoStore } from "../stores/use-video-store";

interface useVideoHotkeysProps {
  ref: React.RefObject<HTMLVideoElement | null>;
  editable?: boolean;
  enabled?: boolean;
  onOpenShortcutHelp?: () => void;
  onToggleMute?: () => void;
}

function useVideoHotkeys({
  ref,
  editable = false,
  enabled = true,
  onOpenShortcutHelp,
  onToggleMute,
}: useVideoHotkeysProps) {
  const { currentMin, currentMax, setCurrentMin, setCurrentMax } =
    useVideoStore();

  useHotkeys(
    "space",
    (event) => {
      event.preventDefault();
      ref.current?.paused ? ref.current.play() : ref.current?.pause();
    },
    { enabled },
  );

  useHotkeys(
    "left",
    (event) => {
      if (!editable) return;

      event.preventDefault();
      const el = ref.current;
      if (!el) return;

      el.currentTime = Math.max(currentMin, el.currentTime - 10);
    },
    { enabled },
  );

  useHotkeys(
    "right",
    (event) => {
      if (!editable) return;

      event.preventDefault();
      const el = ref.current;
      if (!el) return;

      el.currentTime = Math.min(currentMax, el.currentTime + 10);
    },
    { enabled },
  );

  useHotkeys(
    "i",
    () => {
      if (!editable) return;

      const currentTime = ref.current?.currentTime;
      if (currentTime !== undefined && currentTime < currentMax) {
        setCurrentMin(currentTime);
      }
    },
    { enabled },
  );

  useHotkeys(
    "o",
    () => {
      if (!editable) return;

      const currentTime = ref.current?.currentTime;
      if (currentTime !== undefined && currentTime > currentMin) {
        setCurrentMax(currentTime);

        if (ref.current) {
          ref.current.currentTime = Math.max(currentMin, currentTime - 2);
        }
      }
    },
    { enabled },
  );

  useHotkeys(
    "m",
    () => {
      onToggleMute?.();
    },
    { enabled },
  );

  useHotkeys("shift+slash", () => {
    onOpenShortcutHelp?.();
  });
}

export default useVideoHotkeys;
