"use client";

import { useVideoClipList } from "@/features/video/api/clip-list";
import Clip from "./clip";
import { Video } from "../../types/video";
import { Button } from "@/components/ui/button";

interface ClipListProps {
  onSelect: (video: Video) => void;
}

function ClipList({ onSelect }: ClipListProps) {
  // 인자를 안 넘기면 훅이 기본값(최신순·전체)을 채운다. 이 목록은 홈 사이드바
  // 전용이라 조건이 없다 — 필터·정렬은 `/me/clips`가 갖는다.
  const { clips, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useVideoClipList();

  return (
    <>
      {isLoading ? (
        <div className="font-bold">
          <div className="size-9 animate-spin rounded-full border-4 border-secondary border-t-primary" />
        </div>
      ) : clips.length > 0 ? (
        <>
          <ol className="flex flex-col gap-4">
            {clips.map((video) => (
              <Clip key={video.id} video={video} onSelect={onSelect} />
            ))}
          </ol>
          {hasNextPage && (
            <div className="flex justify-center py-8">
              <Button
                variant="outline"
                size="lg"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? "불러오는 중…" : "더 보기"}
              </Button>
            </div>
          )}
        </>
      ) : (
        <p className="text-muted-foreground">클립이 없습니다.</p>
      )}
    </>
  );
}

export default ClipList;
