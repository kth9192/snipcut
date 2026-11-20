"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "cn";
import { CircleQuestionMark, Scissors, Volume2, VolumeX } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useVideoControl } from "../../hooks/use-video-control";
import useVideoHotkeys from "../../hooks/use-video-hotkeys";
import { useVideoStore } from "../../stores/use-video-store";
import PlayheadMarker from "./playhead-marker";
import ShortcutHelpDialog from "./shortcut-help-dialog";
import Slider from "./slider";
import TimeReadout from "./time-readout";
import VolumeSlider from "../detail/volume-slider";
import { useRouter } from "next/navigation";
import { Route } from "next";
import { useSystemStore } from "@/stores/systemStore";

const Player = dynamic(() => import("@/features/video/components/player"), {
  ssr: false,
});

interface ClipCutterProps {
  isLoggedIn: boolean;
  isLoading: boolean;
  heading?: string;
  source?: { videoUrl: string; startAt: number; endAt: number };
  savedHref?: Route;
  ensureSession?: () => Promise<void>;
}

function ClipCutter({
  isLoggedIn,
  isLoading,
  heading,
  source,
  savedHref,
  ensureSession,
}: ClipCutterProps) {
  const {
    fullLeng,
    currentMin,
    currentMax,
    videoUrl,
    setCurrentMin,
    setCurrentMax,
  } = useVideoStore((state) => state);

  const router = useRouter();
  const [isShortcutHelpOpen, setIsShortcutHelpOpen] = useState(false);
  const playerRef = useRef<HTMLVideoElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [loopEnabled, setLoopEnabled] = useState(true);
  const [isMute, setIsMute] = useState(true);
  // 기본 1은 볼륨 조절이 생기기 전 편집기 소리와 같은 값이다(플레이어 기본값).
  const [volume, setVolume] = useState(1);

  // 상세(`clip-feed.tsx`)와 같은 묶음 — 볼륨과 음소거는 독립 축이라, 올렸는데
  // 음소거면 안 들리고 해제했는데 볼륨이 0이어도 안 들린다.
  const handleVolumeChange = (v: number) => {
    setVolume(v);
    if (v > 0) setIsMute(false);
  };

  const handleToggleMute = () => {
    if (isMute && volume === 0) setVolume(0.5);
    setIsMute((prev) => !prev);
  };

  const { handleDuration, saveClip } = useVideoControl();
  useVideoHotkeys({
    ref: playerRef,
    editable: true,
    onOpenShortcutHelp: () => setIsShortcutHelpOpen((prev) => !prev),
    onToggleMute: handleToggleMute,
  });

  const save = async (name: string) => {
    await saveClip(name, {
      onSave: () => {
        if (savedHref) return router.push(savedHref);
        if (inputRef.current) inputRef.current.value = "";
      },
      ensureSession: isLoggedIn ? undefined : ensureSession,
    }).catch((err) => {
      console.error(err);
      useSystemStore
        .getState()
        .showToast(`저장에 실패했습니다. 다시 시도해주세요`);
    });
  };

  useEffect(() => {
    const src = source?.videoUrl;
    const from = source?.startAt;
    const to = source?.endAt;

    if (src === undefined || from === undefined || to === undefined) return;

    const { reset, setVideoUrl, setCurrentMin, setCurrentMax } =
      useVideoStore.getState();

    reset();
    setVideoUrl(src);
    setCurrentMin(from);
    setCurrentMax(to);

    return () => reset();
  }, [source?.videoUrl, source?.startAt, source?.endAt]);

  return (
    <section className="flex w-full max-w-xl flex-col items-center gap-6 rounded-2xl border border-border/70 bg-card p-8">
      <div className="flex w-full min-w-0 items-center gap-2">
        <h2
          className={cn(
            "min-w-0 flex-1 truncate text-center",
            heading
              ? "display text-xl text-foreground"
              : "text-base font-medium text-muted-foreground",
          )}
        >
          {heading || "원하는 구간을 지정하고 저장해 보세요"}
        </h2>
        <ShortcutHelpDialog
          isOpen={isShortcutHelpOpen}
          onOpenChange={setIsShortcutHelpOpen}
        >
          <Button variant="ghost" size="icon-sm" aria-label="단축키 도움말">
            <CircleQuestionMark className="size-4 text-muted-foreground" />
          </Button>
        </ShortcutHelpDialog>
      </div>
      {videoUrl ? (
        <Player
          videoUrl={videoUrl}
          currentMin={currentMin}
          currentMax={currentMax}
          onDurationChange={handleDuration}
          playerRef={playerRef}
          loop={loopEnabled}
          mute={isMute}
          volume={volume}
        />
      ) : (
        <div className="aspect-video w-full rounded-lg border border-border bg-muted" />
      )}

      {/* gap-4: 볼륨 썸은 100%에서 트랙 끝 밖으로 반(6px)이 튀어나와, gap-2면 「구간 반복」에 붙었다 */}
      <div className="flex gap-4">
        <div className="flex items-center gap-2">
          <Button
            variant={isMute ? "outline" : "default"}
            size="icon-sm"
            onClick={handleToggleMute}
            className={cn(
              "rounded-sm cursor-pointer",
              isMute && "border border-border",
            )}
            aria-label={isMute ? "음소거 해제" : "음소거"}
            aria-pressed={isMute}
          >
            {isMute ? (
              <VolumeX className="size-4" />
            ) : (
              <Volume2 className="size-4" />
            )}
          </Button>
          <VolumeSlider
            value={volume}
            onChange={handleVolumeChange}
            isMuted={isMute}
            tone="surface"
          />
        </div>
        <div className="flex  items-center gap-2 mx-auto">
          <Label htmlFor="loop-switch" className="mr-2">
            구간 반복
          </Label>
          <Switch
            id="loop-switch"
            checked={loopEnabled}
            onCheckedChange={setLoopEnabled}
          />
        </div>
      </div>

      <div className="flex w-full items-center gap-3">
        <Scissors className="size-5 shrink-0 text-muted-foreground" />
        <div className="relative flex-1">
          <Slider
            max={fullLeng}
            values={[currentMin, currentMax]}
            onChange={(value) => {
              const [nextMin, nextMax] = value;

              if (nextMax !== currentMax && playerRef.current) {
                playerRef.current.currentTime = Math.max(nextMin, nextMax - 2); // 루프 끝에 바로 도달해서 바로 루프앞으로 돌아가는걸 방지
              }
              setCurrentMin(value[0]);
              setCurrentMax(value[1]);
            }}
            loop={loopEnabled}
          />
          <PlayheadMarker playerRef={playerRef} max={fullLeng} />
        </div>
        <TimeReadout playerRef={playerRef} currentMax={currentMax} />
      </div>

      {isLoading ? null : (
        <div className="flex w-full items-center gap-2">
          <Input
            ref={inputRef}
            placeholder="클립 이름"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                save(event.currentTarget.value);
              }
            }}
          />
          <Button
            className="shrink-0 gap-1"
            onClick={() => {
              if (inputRef.current) save(inputRef.current.value);
            }}
          >
            저장 <Scissors className="w-4" />
          </Button>
        </div>
      )}
    </section>
  );
}

export default ClipCutter;
