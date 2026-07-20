"use client";
import { Button } from "@/components/ui/button";
import { ClipboardCopy } from "lucide-react";
import Link from "next/link";
import { useCopyToast } from "../hooks/useCopyToast";
import { Video } from "../types/video";
import { convertIndicatorFormat } from "../utils/time";
import Player from "./player";
import useVideoHotkeys from "../hooks/use-video-hotkeys";
import { useRef } from "react";

interface ClipViewerProps {
  clip: Video;
}

function ClipViewer({ clip }: ClipViewerProps) {
  const { copyWithToast } = useCopyToast();
  const playerRef = useRef<HTMLVideoElement | null>(null);
  useVideoHotkeys({ ref: playerRef });

  const range = `${convertIndicatorFormat(clip.startAt)} ~ ${convertIndicatorFormat(clip.endAt)}`;
  const leng = `${convertIndicatorFormat(clip.endAt - clip.startAt)}`;

  return (
    <main className="w-full min-h-screen max-w-3xl mx-auto px-4 py-16">
      <div className="mb-6 flex flex-col gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{clip.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {range} · {leng}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() =>
            copyWithToast(`${window.location.origin}/clip/${clip.id}`)
          }
        >
          <ClipboardCopy className="size-4" />
          링크 복사
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <Player
          videoUrl={clip.videoUrl}
          currentMin={clip.startAt}
          currentMax={clip.endAt}
          onDurationChange={() => {}}
        />
      </div>

      <div className="mt-12 flex flex-col items-center gap-2">
        <Button asChild size="lg">
          <Link href="/explore">더 많은 클립 둘러보기 →</Link>
        </Button>
      </div>
    </main>
  );
}

export default ClipViewer;
