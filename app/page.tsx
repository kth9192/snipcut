"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Wordmark } from "@/components/wordmark";
import PlayheadMarker from "@/features/video/components/editor/playhead-marker";
import ShortcutHelpDialog from "@/features/video/components/editor/shortcut-help-dialog";
import Slider from "@/features/video/components/editor/slider";
import TimeReadout from "@/features/video/components/editor/time-readout";
import { useVideoControl } from "@/features/video/hooks/use-video-control";
import useVideoHotkeys from "@/features/video/hooks/use-video-hotkeys";
import { useVideoStore } from "@/features/video/stores/use-video-store";
import useSession from "@/hooks/useSession";
import { BRAND_DESCRIPTOR } from "@/lib/brand";
import { cn } from "cn";
import { CircleQuestionMark, Scissors, Volume2, VolumeX } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";

const Player = dynamic(() => import("@/features/video/components/player"), {
  ssr: false,
});

export default function Home() {
  const { session, isLoading } = useSession();
  const playerRef = useRef<HTMLVideoElement | null>(null);
  const [isShortcutHelpOpen, setIsShortcutHelpOpen] = useState(false);

  const searchInput = useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const [loopEnabled, setLoopEnabled] = useState(true);
  const [isMute, setIsMute] = useState(true);

  const { setVideo, handleDuration, saveClip } = useVideoControl();
  useVideoHotkeys({
    ref: playerRef,
    editable: true,
    onOpenShortcutHelp: () => setIsShortcutHelpOpen((prev) => !prev),
  });

  const save = (name: string) => {
    saveClip(name, () => {
      if (inputRef.current) inputRef.current.value = "";
    });
  };

  const {
    fullLeng,
    currentMin,
    currentMax,
    videoUrl,
    title,
    setCurrentMin,
    setCurrentMax,
  } = useVideoStore((state) => state);

  return (
    <main className="flex flex-1 flex-col items-center px-4 py-8 lg:py-24">
      <div className="flex w-full max-w-5xl flex-col items-center gap-10 lg:gap-14">
        {/* 히어로 */}
        <header className="flex flex-col items-center gap-3 text-center">
          <h1>
            <Wordmark size="md" />
          </h1>
          <p className="text-sm font-medium text-muted-foreground">
            {BRAND_DESCRIPTOR}
          </p>
        </header>

        {/* URL 입력 */}
        <div
          className={cn(
            "flex w-full max-w-2xl items-center gap-2 rounded-full border border-border bg-muted px-4 h-12",
            isFocused && "bg-background border-ring ring-3 ring-ring/50",
          )}
        >
          {/* 모바일 폰트가 16px 미만이면 iOS가 포커스에 자동 줌한다 — `ui/input`과 같은 짝을 쓴다. */}
          <input
            ref={searchInput}
            type="text"
            aria-label="주소를 입력해 보세요!"
            className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-base md:text-sm"
            placeholder="유튜브 주소를 붙여넣어 보세요"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.key === "Enter" && searchInput.current) {
                setVideo(searchInput.current.value);
              }
            }}
          />
          <Button
            size="sm"
            className="shrink-0 rounded-full"
            onClick={() =>
              searchInput.current && setVideo(searchInput.current.value)
            }
          >
            영상 가져오기
          </Button>
        </div>

        {/* 워크스페이스 — 작업 패널 하나다. 옆 칼럼(내 클립 · 시연 목록)이 차례로
            빠지면서 `lg:flex-row`가 의미를 잃었다(`done.md` 「홈 목록 철거」·「시연 목록
            철거」). 로그인 여부와 무관하게 한 칼럼이다. */}
        <div className="flex w-full flex-col items-center">
          <section className="flex w-full max-w-xl flex-col items-center gap-6 rounded-2xl border border-border/70 bg-card p-8">
            <div className="flex items-center gap-2">
              <h2
                className={cn(
                  "w-full truncate text-center",
                  title
                    ? "display text-xl text-foreground"
                    : "text-base font-medium text-muted-foreground",
                )}
              >
                {title || "원하는 구간을 지정하고 저장해 보세요"}
              </h2>
              <ShortcutHelpDialog
                isOpen={isShortcutHelpOpen}
                onOpenChange={setIsShortcutHelpOpen}
              >
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="단축키 도움말"
                >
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
              />
            ) : (
              <div className="aspect-video w-full rounded-lg border border-border bg-muted" />
            )}

            <div className="flex gap-2">
              <Button
                variant={isMute ? "outline" : "default"}
                size="icon-sm"
                onClick={() => setIsMute((prev) => !prev)}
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
                      playerRef.current.currentTime = Math.max(
                        nextMin,
                        nextMax - 2,
                      ); // 루프 끝에 바로 도달해서 바로 루프앞으로 돌아가는걸 방지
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

            {isLoading
              ? null
              : session.isLoggedIn && (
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
        </div>
      </div>
    </main>
  );
}
