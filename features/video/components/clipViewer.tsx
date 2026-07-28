"use client";
import { Button } from "@/components/ui/button";
import { watchUrl } from "@/lib/youtube";
import { ClipboardCopy, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useCopyToast } from "../hooks/useCopyToast";
import { PublicClip } from "../types/video";
import { convertIndicatorFormat, formatClipDate } from "../utils/time";
import Player from "./player";
import useVideoHotkeys from "../hooks/use-video-hotkeys";
import { useRef } from "react";
import CuratorAvatar from "@/components/curatorAvatar";

interface ClipViewerProps {
  clip: PublicClip;
}

function ClipViewer({ clip }: ClipViewerProps) {
  const { copyWithToast } = useCopyToast();
  const playerRef = useRef<HTMLVideoElement | null>(null);
  useVideoHotkeys({ ref: playerRef });

  const range = `${convertIndicatorFormat(clip.startAt)} ~ ${convertIndicatorFormat(clip.endAt)}`;
  const leng = `${convertIndicatorFormat(clip.endAt - clip.startAt)}`;
  const created = formatClipDate(clip.createAt);
  const sourceUrl = watchUrl(clip.videoId, clip.startAt, clip.videoUrl);

  return (
    <main className="w-full min-h-screen max-w-3xl mx-auto px-4 py-16">
      <div className="mb-6 flex flex-col gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{clip.name}</h1>
          <Link
            href={`/curator/${clip.user.id}`}
            className="mt-2 inline-flex items-center gap-2"
          >
            <CuratorAvatar
              name={clip.user.name}
              seed={clip.user.id}
              className="size-8 text-sm"
            />
            <span className="text-sm font-medium">{clip.user.name}</span>
          </Link>
          <p className="mt-1 text-sm text-muted-foreground">
            {range} · {leng} ·{" "}
            <time dateTime={new Date(clip.createAt).toISOString()}>
              {created}
            </time>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              copyWithToast(`${window.location.origin}/clip/${clip.id}`)
            }
          >
            <ClipboardCopy className="size-4" />
            링크 복사
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" />
              YouTube에서 원본 보기
            </a>
          </Button>
        </div>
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
