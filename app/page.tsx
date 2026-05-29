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

          <h1 className="text-3xl font-bold whitespace-nowrap">
            Youtube-clipper
          </h1>
        </span>

        <h2 className="mt-7.5 font-medium text-gray-400">
          좋아하는 유튜브 영상의 구간을 저장해 보세요!
        </h2>
        <div
          className={classnames(
            "flex w-full xl:w-225 gap-2 py-1.5  border-b-2",
            isFocused && "border-red-500",
          )}
        >
          <input
            ref={searchInput}
            type="text"
            aria-label="주소를 입력해 보세요!"
            className="w-full h-12 bg-transparent border-none mr-3 px-2 leading-tight focus:outline-none focus:ring-0"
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
          <button
            type="button"
            className="h-10 whitespace-nowrap bg-white border border-[#3EA6FF] rounded-lg px-4 text-[#3EA6FF] hover:text-white hover:bg-[#3EA6FF] transition ease-in-out"
            onClick={() =>
              searchInput.current && setVideo(searchInput.current.value)
            }
          >
            영상 가져오기
          </button>
        </div>

        <div className="flex flex-col items-center gap-4 mt-40">
          <h1
            className={classnames(
              "w-full truncate text-center",
              title
                ? "font-bold text-black text-xl"
                : "font-medium text-gray-400",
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
            <div className="w-[384px] aspect-video bg-white border border-gray-200 " />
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
                  className="rounded border border-[#E9E9EA] w-96 shadow-sm p-2 mb-4"
                  onInput={(event) => {
                    nameRef.current = event.currentTarget.value;
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      nameRef.current = event.currentTarget.value;
                    }
                  }}
                />
                <button
                  className="flex justify-center items-center w-fit h-10 px-3 py-2 mb-4
          border bg-white border-green-500 rounded-lg text-green-500 hover:border-transparent hover:bg-green-500 hover:text-white transition-all"
                  onClick={() => saveClip(nameRef.current)}
                >
                  저장 <ScissorsIcon className="w-4" />
                </button>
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
