"use client";

import { useVideoClipList } from "@/features/video/api/clip-list";
import Clip from "./clip";
import { Video } from "../types/video";

interface ClipListProps {
  onSelect: (video: Video) => void;
}

function ClipList({ onSelect }: ClipListProps) {
  const { data: videoClipList, isLoading: videoClipsLoading } =
    useVideoClipList();

  return (
    <>
      {videoClipsLoading ? (
        <div className="font-bold">
          <div className="size-9 animate-spin rounded-full border-4 border-secondary border-t-primary" />
        </div>
      ) : videoClipList && videoClipList.length > 0 ? (
        <ol className="flex flex-col gap-4">
          {videoClipList &&
            videoClipList.map((video) => (
              <Clip key={video.id} video={video} onSelect={onSelect} />
            ))}
        </ol>
      ) : (
        <p className="text-muted-foreground">클립이 없습니다.</p>
      )}
    </>
  );
}

export default ClipList;
