"use client";

import EmptyState from "@/components/empty-state";
import { SearchX, ThumbsUp, TriangleAlert } from "lucide-react";
import { useLikedList } from "../../api/liked";
import ClipCard from "./clip-card";
import { GridSkeleton } from "./grid-skeleton";
import { Button } from "@/components/ui/button";
import { SavedListQuery } from "../../types/video";
import Link from "next/link";

interface LikedListProps {
  query: SavedListQuery;
}

function LikedList({ query }: LikedListProps) {
  const {
    clips,
    error,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useLikedList(query);

  if (isLoading) return <GridSkeleton />;

  if (error)
    return (
      <EmptyState
        icon={<TriangleAlert className="size-10" />}
        title={"내 좋아요 목록을 불러오지 못했어요"}
        description="잠시 후 다시 시도해주세요"
      />
    );

  // 비공개로 돌아간 클립은 서버가 목록에서 빼므로(`isPublic` 필터), 여기 남은 건
  // 전부 눌러서 볼 수 있는 것들이다 — 카드에 「볼 수 없음」 상태를 만들 필요가 없다.
  // 목록에 있다는 것 자체가 「좋아요를 눌렀다」는 표시라 카드에도 표식을 넣지 않는다
  // (`bookmarked-list.tsx`와 같은 논리).
  if (clips.length === 0)
    return query.title !== undefined ? (
      <EmptyState
        icon={<SearchX className="size-10" />}
        title="조건에 맞는 클립이 없어요"
        description="다른 검색어로 찾아보세요"
        action={
          <Button asChild variant={"outline"}>
            <Link href={"/me/liked"}>검색 해제</Link>
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={<ThumbsUp className="size-10" />}
        title={"내 좋아요 목록이 없어요"}
      />
    );

  return (
    <>
      <ol className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {clips.map((likedClip) => (
          <ClipCard key={likedClip.id} clip={likedClip} />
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
  );
}

export default LikedList;
