"use client";

import { useVideoClipList } from "@/features/video/api/clip-list";
import Clip from "./clip";
import { ClipListQuery, Video } from "../../types/video";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/empty-state";
import { SearchX } from "lucide-react";
import Link from "next/link";

interface ClipListProps {
  onSelect: (video: Video) => void;
  // 안 넘기면 훅이 기본값(최신순·전체)을 채운다. 홈 사이드바가 그 경로다.
  query?: ClipListQuery;
}

function ClipList({ onSelect, query }: ClipListProps) {
  const { clips, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useVideoClipList(query);

  // 정렬은 결과 집합을 안 바꾸므로 여기 안 넣는다 — 「필터를 걸어서 비었다」와
  // 「원래 없다」를 가르는 게 목적이다.
  const isFiltered = query?.isPublic !== undefined;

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
      ) : isFiltered ? (
        /* 필터 때문에 빈 것은 원래 없는 것과 다르다 — 여기서만 `EmptyState`를 쓴다.
           필터는 `/me/clips`에만 있으므로 홈 사이드바(384px)에는 이 가지가 안 온다.
           `py-24`짜리 빈 상태가 좁은 칼럼에 들어가면 세로 리듬이 망가진다. */
        <EmptyState
          icon={<SearchX className="size-10" />}
          title="조건에 맞는 클립이 없어요"
          description="다른 공개 상태로 찾아보세요"
          action={
            <Button asChild variant="outline">
              <Link href="/me/clips">필터 해제</Link>
            </Button>
          }
        />
      ) : (
        <p className="text-muted-foreground">클립이 없습니다.</p>
      )}
    </>
  );
}

export default ClipList;
