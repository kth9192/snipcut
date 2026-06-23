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
    <main className="flex flex-col items-center min-h-screen p-2 lg:p-24 ">
      <div className="flex flex-col w-full max-w-400 justify-center items-center">
        <span className="flex flex-col items-center mt-10">
          <Image
            src={"/youtube-logo.png"}
            alt={"logo"}
            width={64}
            height={64}
          />

          <h1 className="text-2xl font-bold tracking-tight whitespace-nowrap">
            Youtube-clipper
          </h1>
        </span>

        <h2 className="mt-7.5 font-medium text-muted-foreground">
          좋아하는 유튜브 영상의 구간을 저장해 보세요!
        </h2>
        <div
          className={classnames(
            "flex w-full xl:w-225 bg-muted rounded-full border border-border px-4 h-12 items-center",
            isFocused && "bg-background ring-2 ring-ring",
          )}
        >
          <input
            ref={searchInput}
            type="text"
            aria-label="주소를 입력해 보세요!"
            className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-sm"
            placeholder="주소를 입력해 보세요!"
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
            onClick={() =>
              searchInput.current && setVideo(searchInput.current.value)
            }
          >
            영상 가져오기
          </Button>
        </div>

        <div className="flex flex-col items-center gap-4 mt-40">
          <h1
            className={classnames(
              "w-full truncate text-center",
              title
                ? "font-bold text-foreground text-xl"
                : "font-medium text-muted-foreground",
            )}
          >
            {title || "원하는 시간을 지정하고 영상을 저장해보세요"}
          </h1>
          {videoUrl ? (
            <Player
              videoUrl={videoUrl}
              currentMin={currentMin}
              currentMax={currentMax}
              onDurationChange={handleDuration}
            />
          ) : (
            <div className="w-[384px] aspect-video bg-card rounded-lg border border-border" />
          )}
          <div className="flex items-center w-full gap-4 my-6">
            <ScissorsIcon className="size-6" />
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
            <>
              <div className="flex flex-col items-center">
                <input
                  type="text"
                  placeholder="이름"
                  className="rounded-lg border border-input bg-background px-4 h-11 text-sm w-96 mb-4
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
                  className="mb-4 gap-1"
                  onClick={() => saveClip(nameRef.current)}
                >
                  저장 <ScissorsIcon className="w-4" />
                </Button>
              </div>

              <div className="relative flex flex-col items-center">
                <div className="mb-2 text-lg font-bold">저장 목록</div>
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
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
