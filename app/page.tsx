/* design.md 준수 · 패밀리: 도구·관리 */
"use client";

import { Wordmark } from "@/components/wordmark";
import { BRAND_DESCRIPTOR } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import ClipList from "@/features/video/components/clip-list";
import PlayheadMarker from "@/features/video/components/playhead-marker";
import TimeReadout from "@/features/video/components/time-readout";
import ShortcutHelpDialog from "@/features/video/components/shortcut-help-dialog";
import Slider from "@/features/video/components/slider";
import useVideoHotkeys from "@/features/video/hooks/use-video-hotkeys";
import { useVideoControl } from "@/features/video/hooks/use-video-control";
import { useVideoStore } from "@/features/video/stores/use-video-store";
import useSession from "@/hooks/useSession";
import { cn } from "cn";
import { CircleQuestionMark, Scissors, Volume2, VolumeX } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import SectionLabel from "@/components/section-label";
import DemoStrip from "@/features/video/components/demo-strip";

const Player = dynamic(() => import("@/features/video/components/player"), {
  ssr: false,
});

export default function Home() {
  const { session, isLoading } = useSession();
  const playerRef = useRef<HTMLVideoElement | null>(null);
  const [isShortcutHelpOpen, setIsShortcutHelpOpen] = useState(false);

  const searchInput = useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const nameRef = useRef<string>("");

  const [loopEnabled, setLoopEnabled] = useState(true);
  const [isMute, setIsMute] = useState(true);

  const { setVideo, handleDuration, saveClip, loadClip } = useVideoControl();
  useVideoHotkeys({
    ref: playerRef,
    editable: true,
    onOpenShortcutHelp: () => setIsShortcutHelpOpen((prev) => !prev),
  });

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
            isFocused && "bg-background ring-2 ring-ring",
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

        {/* 워크스페이스: 좌 작업 / 우 내 클립 */}
        <div className="flex w-full flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-center">
          {/* 좌: 작업 패널 */}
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
                    <input
                      type="text"
                      placeholder="클립 이름"
                      className="h-11 w-full rounded-lg border border-input bg-background px-4 text-base md:text-sm
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onInput={(event) => {
                        nameRef.current = event.currentTarget.value;
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          saveClip(nameRef.current);
                        }
                      }}
                    />
                    <Button
                      className="shrink-0 gap-1"
                      onClick={() => saveClip(nameRef.current)}
                    >
                      저장 <Scissors className="w-4" />
                    </Button>
                  </div>
                )}
          </section>

          {/* 세션 `isLoading`이 가장 바깥에 있어야 한다 — 빼면 첫 렌더에
              `isLoggedIn`이 거짓이라 로그인 사용자가 새로고침할 때마다 남의 클립이
              떴다 사라진다. 예전 `session.isLoggedIn &&` 형태는 반대 방향(로그인일
              때 나타남)이라 이 문제를 안 겪었다.
              비로그인 분기에 `!videoUrl`을 걸지 않는 것도 의도다 — 걸면 첫 클릭에
              `videoUrl`이 서면서 목록이 자기 손으로 사라져 두 번째를 못 고른다. */}
          {isLoading ? null : session.isLoggedIn ? (
            <aside className="relative flex w-full max-w-sm flex-col gap-4">
              <SectionLabel>내 클립</SectionLabel>

              <ClipList onSelect={loadClip} />
            </aside>
          ) : (
            // 라벨도 `aside`도 `DemoStrip`이 든다 — 보여줄 게 없으면 통째로 사라져야
            // 한다. 위 「내 클립」 쪽과 비대칭인 이유는 그 파일의 주석에 적었다.
            <DemoStrip onSelect={loadClip} />
          )}
        </div>
      </div>
    </main>
  );
}
