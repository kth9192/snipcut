import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { watchUrl } from "@/lib/youtube";
import { Bookmark, ClipboardCopy, ExternalLink, ThumbsUp } from "lucide-react";
import { useToggleBookmark, useToggleLike } from "../api/clip-detail";
import { useCopyToast } from "../hooks/use-copy-toast";
import { PublicClip } from "../types/video";

interface ClipActionsProps {
  clip: PublicClip;
  isLoggedIn: boolean;
}

function ClipActions({ clip, isLoggedIn }: ClipActionsProps) {
  const { mutate: toggleLike } = useToggleLike();

  const { mutate: toggleBookmark } = useToggleBookmark();
  const { copyWithToast } = useCopyToast();
  const sourceUrl = watchUrl(clip.youtubeId, clip.startAt, clip.videoUrl);

  const handleToggleLike = () => {
    // 낙관적 갱신·롤백은 전부 useToggleLike가 캐시에 대고 한다
    toggleLike({ id: clip.id, isLiked: !clip.isLiked });
  };

  const handleToggleBookmark = () => {
    toggleBookmark({ id: clip.id, isBookmarked: !clip.isBookmarked });
  };

  return (
    <div className="flex items-center gap-2">
      {isLoggedIn ? (
        <Button
          variant={"outline"}
          size={"sm"}
          aria-pressed={clip.isLiked}
          onClick={handleToggleLike}
          className="flex items-center gap-1.5 px-3 text-base"
        >
          <ThumbsUp
            className={cn("", clip.isLiked && "fill-current text-like")}
          />
          {clip.likeCount}
        </Button>
      ) : (
        // 로그인하면 이 자리가 버튼으로 바뀐다 — 숫자가 튀지 않도록
        // sm 버튼의 h-7·gap-1.5·px-3·아이콘 size-3.5를 그대로 맞춘다.
        <span className="inline-flex h-7 items-center gap-1.5 px-3 text-base">
          <ThumbsUp
            className={cn("size-3.5", clip.isLiked && "fill-current text-like")}
          />
          {clip.likeCount}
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
              clip.isBookmarked && "fill-current text-foreground",
            )}
          />
        </Button>
      )}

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
  );
}

export default ClipActions;
