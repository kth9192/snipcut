"use client";
import { Button } from "@/components/ui/button";
import { CircleCheck, Paperclip } from "lucide-react";
import { systemStore } from "@/stores/systemStore";
import { Video } from "../types/video";
import { convertIndicatorFormat } from "../utils/time";
import Player from "./player";

interface ClipViewerProps {
  clip: Video;
}

function ClipViewer({ clip }: ClipViewerProps) {
  const { showToast } = systemStore();

  const handleCopyVideoLink = async (coppedLink: string) => {
    try {
      await navigator.clipboard.writeText(coppedLink);

      showToast(
        <div className="flex items-center">
          <CircleCheck />
          <span>coppied!</span>
        </div>,
      );
    } catch (error) {
      console.log(error);
    }
  };

  const range = `${convertIndicatorFormat(clip.startAt)}~
        ${convertIndicatorFormat(clip.endAt)}`;

  const leng = `${convertIndicatorFormat(clip.endAt - clip.startAt)}`;
  return (
    <main className="w-full min-h-screen max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-2xl font-semibold">{clip.name}</h1>
      <div>
        {range}
        <span> · </span>
        {leng}
      </div>
      <Button
        className="w-fit aspect-square p-1 rounded bg-primary/70 text-white"
        onClick={() => handleCopyVideoLink(clip.videoUrl)}
      >
        <Paperclip className="size-4" />
      </Button>

      <Player
        videoUrl={clip.videoUrl}
        currentMin={clip.startAt}
        currentMax={clip.endAt}
        onDurationChange={() => {}}
      />
      <hr className="bg-gray-500 min-h-0.5 my-5" />
      <div>더 많은 클립보기</div>
    </main>
  );
}

export default ClipViewer;
