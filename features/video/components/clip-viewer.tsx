"use client";

import CuratorAvatar from "@/components/curator-avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { watchUrl } from "@/lib/youtube";
import { Bookmark, ClipboardCopy, ExternalLink, ThumbsUp } from "lucide-react";
import Link from "next/link";
import {
  useClipDetail,
  useToggleBookmark,
  useToggleLike,
} from "../api/clip-detail";
import { useCopyToast } from "../hooks/use-copy-toast";
import { ClipDetail } from "../types/video";
import { convertIndicatorFormat, formatClipDate } from "../utils/time";
import ClipMeasureBar from "./clip-measure-bar";
import ClipStage from "./clip-stage";
import { useState } from "react";

interface ClipViewerProps {
  clip: ClipDetail;
  isLoggedIn: boolean;
}

function ClipViewer({ clip, isLoggedIn }: ClipViewerProps) {
  const { copyWithToast } = useCopyToast();

  const range = `${convertIndicatorFormat(clip.startAt)} ~ ${convertIndicatorFormat(clip.endAt)}`;
  const leng = `${convertIndicatorFormat(clip.endAt - clip.startAt)}`;
  const created = formatClipDate(clip.createAt);
  const sourceUrl = watchUrl(clip.youtubeId, clip.startAt, clip.videoUrl);

  const [volume, setVolume] = useState(0.7);

  const [isMuted, setIsMuted] = useState(true);

  const { mutate: toggleLike } = useToggleLike();

  const { mutate: toggleBookmark } = useToggleBookmark();

  // 서버 컴포넌트가 넘긴 clip은 시드일 뿐이고 정본은 캐시다 — 뒤로가기로 낡은 RSC
  // props를 들고 돌아와도 캐시가 이긴다(`useState`는 마운트마다 props로 되감겼다).
  const { data } = useClipDetail(clip.id, clip);
  const { isLiked, likeCount, isBookmarked } = data.result;

  const handleToggleLike = () => {
    // 낙관적 갱신·롤백은 전부 useToggleLike가 캐시에 대고 한다
    toggleLike({ id: clip.id, isLiked: !isLiked });
  };

  const handleToggleBookmark = () => {
    toggleBookmark({ id: clip.id, isBookmarked: !isBookmarked });
  };

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    if (v > 0) setIsMuted(false);
  };

  const handleToggleMute = () => {
    if (isMuted && volume === 0) setVolume(0.5);
    setIsMuted((prev) => !prev);
  };

  return (
    <main className="w-full min-h-screen max-w-3xl mx-auto px-4 py-16">
      <div className="mb-6 flex flex-col gap-3">
        <div className="flex justify-between">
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

          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <Button
                variant={"outline"}
                size={"sm"}
                aria-pressed={isLiked}
                onClick={handleToggleLike}
                className="flex items-center gap-1.5 px-3 text-base"
              >
                <ThumbsUp
                  className={cn("", isLiked && "fill-current text-like")}
                />
                {likeCount}
              </Button>
            ) : (
              // 로그인하면 이 자리가 버튼으로 바뀐다 — 숫자가 튀지 않도록
              // sm 버튼의 h-7·gap-1.5·px-3·아이콘 size-3.5를 그대로 맞춘다.
              <span className="inline-flex h-7 items-center gap-1.5 px-3 text-base">
                <ThumbsUp
                  className={cn(
                    "size-3.5",
                    isLiked && "fill-current text-like",
                  )}
                />
                {likeCount}
              </span>
            )}

            {isLoggedIn && (
              <Button
                variant={"outline"}
                size="sm"
                onClick={handleToggleBookmark}
                className="flex items-center gap-1.5 px-3 text-base"
              >
                <Bookmark
                  className={cn(
                    "",
                    isBookmarked && "fill-current text-foreground",
                  )}
                />
              </Button>
            )}
          </div>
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

      <ClipStage
        clip={clip}
        className="h-[60dvh]"
        isMuted={isMuted}
        volume={volume}
        handleToggleMute={handleToggleMute}
        handleVolumeChange={handleVolumeChange}
      />

      {clip.duration && (
        <div className="my-4">
          <ClipMeasureBar
            duration={clip.duration}
            startAt={clip.startAt}
            endAt={clip.endAt}
          />
        </div>
      )}
      <div className="mt-12 flex flex-col items-center gap-2">
        <Button asChild size="lg">
          <Link href="/explore">더 많은 클립 둘러보기 →</Link>
        </Button>
      </div>
    </main>
  );
}

export default ClipViewer;
