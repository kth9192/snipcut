import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { systemStore } from "@/stores/systemStore";
import { CircleCheck, ClipboardCopy, Play, Trash2 } from "lucide-react";
import { useRemoveClip, useToggleClipPublic } from "../api/video";
import { useVideoControl } from "../hooks/useVideoControl";
import { Video } from "../types/video";
import { convertIndicatorFormat } from "../utils/time";

interface ClipProps {
  video: Video;
}

function Clip({ video }: ClipProps) {
  const { loadClip } = useVideoControl();
  const { showToast } = systemStore((state) => state);

  const { mutate: removeClip } = useRemoveClip();
  const { mutate: togglePublic } = useToggleClipPublic();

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

  const handleShare = (video: Video) => {
    const link = `${window.location.origin}/clip/${video.id}`;

    if (video.isPublic) {
      handleCopyVideoLink(link);
    } else {
      togglePublic(
        { id: video.id, isPublic: true },
        { onSuccess: () => handleCopyVideoLink(link) },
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
        className="flex items-center gap-1 cursor-pointer pl-2"
        onClick={() => loadClip(video)}
      >
        <Play className="size-5" />
        <div className="w-18.75 font-bold truncate text-sm">{`${video.name}`}</div>

        <div className="ml-4 text-sm text-muted-foreground">{`${convertIndicatorFormat(
          video.startAt,
        )} ~ ${convertIndicatorFormat(video.endAt)}`}</div>
      </Button>

      <div className="flex gap-2">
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
