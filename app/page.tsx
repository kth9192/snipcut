"use client";

import dynamic from "next/dynamic";
import ClipList from "@/features/video/components/clipList";
import Slider from "@/features/video/components/slider";
import Toast from "@/components/Toast";
import { videoStore } from "@/features/video/stores/videoStore";
import { useVideoControl } from "@/features/video/hooks/useVideoControl";
import useAlert from "@/hooks/useAlert";
import useSession from "@/hooks/useSession";
import { CheckBadgeIcon, ScissorsIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import classnames from "classnames";
import Image from "next/image";
import { useRef, useState } from "react";

const Player = dynamic(() => import("@/features/video/components/player"), {
  ssr: false,
});

export default function Home() {
  const { visible } = useAlert();
  const { session } = useSession();
  const { setVideo, handleDuration, saveClip } = useVideoControl();

  const searchInput = useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const nameRef = useRef<string>("");

  const {
    fullLeng,
    currentMin,
    currentMax,
    videoUrl,
    title,
    setCurrentMin,
    setCurrentMax,
  } = videoStore((state) => state);

  return (
    <main className="flex min-h-screen flex-col items-center px-4 py-16 lg:py-24">
      <div className="flex w-full max-w-5xl flex-col items-center gap-14">
        {/* 히어로 */}
        <header className="flex flex-col items-center gap-3 text-center">
          <h1 className="sr-only">Youtube-clipper</h1>
          <Image
            src={"/clip.png"}
            alt={"Youtube-clipper"}
            width={2000}
            height={1001}
            priority
            className="h-24 w-auto"
          />
          <p className="text-sm font-medium text-muted-foreground">
            좋아하는 유튜브 영상의 구간을 잘라 저장하고 공유해 보세요
          </p>
        </header>

        {/* URL 입력 */}
        <div
          className={classnames(
            "flex w-full max-w-2xl items-center gap-2 rounded-full border border-border bg-muted px-4 h-12",
            isFocused && "bg-background ring-2 ring-ring",
          )}
        >
          <input
            ref={searchInput}
            type="text"
            aria-label="주소를 입력해 보세요!"
            className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-sm"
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
            className="shrink-0"
            onClick={() =>
              searchInput.current && setVideo(searchInput.current.value)
            }
          >
            영상 가져오기
          </Button>
        </div>

        {/* 워크스페이스: 좌 작업 / 우 저장 목록 */}
        <div className="flex w-full flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-center">
          {/* 좌: 작업 패널 */}
          <section className="flex w-full max-w-xl flex-col items-center gap-6 rounded-2xl border border-border/70 bg-card p-8">
            <h2
              className={classnames(
                "w-full truncate text-center font-heading",
                title
                  ? "text-xl font-bold tracking-tight text-foreground"
                  : "text-base font-medium text-muted-foreground",
              )}
            >
              {title || "원하는 구간을 지정하고 저장해 보세요"}
            </h2>

            {videoUrl ? (
              <Player
                videoUrl={videoUrl}
                currentMin={currentMin}
                currentMax={currentMax}
                onDurationChange={handleDuration}
              />
            ) : (
              <div className="aspect-video w-full rounded-lg border border-border bg-muted" />
            )}

            <div className="flex w-full items-center gap-3">
              <ScissorsIcon className="size-5 shrink-0 text-muted-foreground" />
              <Slider
                max={fullLeng}
                values={[currentMin, currentMax]}
                onChange={(value) => {
                  setCurrentMin(value[0]);
                  setCurrentMax(value[1]);
                }}
              />
            </div>

            {session.isLoggedIn && (
              <div className="flex w-full items-center gap-2">
                <input
                  type="text"
                  placeholder="클립 이름"
                  className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onInput={(event) => {
                    nameRef.current = event.currentTarget.value;
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      nameRef.current = event.currentTarget.value;
                    }
                  }}
                />
                <Button
                  className="shrink-0 gap-1"
                  onClick={() => saveClip(nameRef.current)}
                >
                  저장 <ScissorsIcon className="w-4" />
                </Button>
              </div>
            )}
          </section>

          {/* 우: 저장 목록 (로그인 시) */}
          {session.isLoggedIn && (
            <aside className="relative flex w-full max-w-sm flex-col gap-4">
              <h2 className="self-center font-heading text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                저장 목록
              </h2>
              {visible && (
                <Toast
                  message={
                    <div className="flex items-center gap-2 font-bold">
                      <CheckBadgeIcon className="w-5 text-green-500" />
                      coppied!
                    </div>
                  }
                />
              )}

              <ClipList />
            </aside>
          )}
        </div>
      </div>
    </main>
  );
}
