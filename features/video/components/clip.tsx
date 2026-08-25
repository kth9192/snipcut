import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ClipboardCopy, ExternalLink, Play, Trash2 } from "lucide-react";
import { useRemoveClip, useToggleClipPublic } from "../api/clip-list";
import { useCopyToast } from "../hooks/use-copy-toast";
import { Video } from "../types/video";
import { convertIndicatorFormat } from "../utils/time";
import Link from "next/link";

interface ClipProps {
  video: Video;
  onSelect: (video: Video) => void;
}

function Clip({ video, onSelect }: ClipProps) {
  const { copyWithToast } = useCopyToast();

  const { mutate: removeClip } = useRemoveClip();
  const { mutate: togglePublic } = useToggleClipPublic();

  const handleShare = (video: Video) => {
    const link = `${window.location.origin}/clip/${video.id}`;

    if (video.isPublic) {
      copyWithToast(link);
    } else {
      togglePublic(
        { id: video.id, isPublic: true },
        { onSuccess: () => copyWithToast(link) },
      );
    }
  };

  return (
    <li
      key={video.id}
      className="flex w-full justify-between items-center bg-card rounded-lg border border-border/60 p-3 hover:bg-secondary transition-colors"
    >
      <Button
        variant={"ghost"}
        className="flex min-w-0 flex-1 items-center justify-start gap-1 cursor-pointer pl-2"
        onClick={() => onSelect(video)}
      >
        <Play className="size-5 shrink-0" />
        <div className="min-w-0 flex-1 truncate text-left font-bold text-sm">
          {video.name}
        </div>

        <div className="ml-4 shrink-0 text-sm text-muted-foreground">{`${convertIndicatorFormat(
          video.startAt,
        )} ~ ${convertIndicatorFormat(video.endAt)}`}</div>
      </Button>

      <div className="flex shrink-0 items-center gap-2">
        {video.isPublic && (
          <Button variant={"ghost"} size="icon" asChild>
            <Link
              href={`/clip/${video.id}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${video.name} 공유 페이지 열기`}
            >
              <ExternalLink className="w-4" />
            </Link>
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            handleShare(video);
          }}
        >
          <ClipboardCopy className="w-4" />
        </Button>

        <Switch
          checked={video.isPublic}
          onCheckedChange={(checked) => {
            togglePublic({ id: video.id, isPublic: checked });
          }}
        />
        <Button
          variant="ghost"
          size="icon"
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            removeClip(video.id);
          }}
        >
          <Trash2 className="w-4" />
        </Button>
      </div>
    </li>
  );
}

export default Clip;
