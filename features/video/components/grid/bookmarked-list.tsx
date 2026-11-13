"use client";

import EmptyState from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Bookmark, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useBookmarkedList } from "../../api/bookmarked";
import ClipCard from "./clip-card";
import { GridSkeleton } from "./grid-skeleton";
import { SavedListQuery } from "../../types/video";

function BookmarkedList({ query }: { query: SavedListQuery }) {
  const {
    clips,
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useBookmarkedList(query);

  if (isLoading) return <GridSkeleton />;

  if (error)
    return (
      <EmptyState
        icon={<TriangleAlert className="size-10" />}
        title={"북마크를 불러오지 못했어요"}
        description="잠시 후 다시 시도해주세요"
      />
    );

  // 비공개로 돌아간 클립은 서버가 목록에서 빼므로(`isPublic` 필터), 여기 남은 건
  // 전부 눌러서 볼 수 있는 것들이다 — 카드에 「볼 수 없음」 상태를 만들 필요가 없다.




  if (clips.length === 0)
    return query.title !== undefined ?
      <EmptyState
        icon={<Bookmark className="size-10" />}
        title={"조건에 맞는 클립이 없어요"}
        description="검색어를 바꾸거나 필터를 초기화해 보세요"
        action={
          <Button asChild variant="outline">
            <Link href="/me/bookmarked">검색 해제</Link>
          </Button>
        }
      />
      : (
        <EmptyState
          icon={<Bookmark className="size-10" />}
          title={"아직 북마크가 없어요"}
          description="마음에 드는 클립에서 북마크를 눌러보세요"
          action={
            <Button asChild variant="outline">
              <Link href="/explore">둘러보기</Link>
            </Button>
          }
        />
      );

  return (
    <>
      <ol className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {clips.map((clip) => (
          <ClipCard key={clip.id} clip={clip} />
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

export default BookmarkedList;
