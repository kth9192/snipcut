"use client";

import { usePublicClipList } from "@/features/video/api/video";
import ClipCard from "@/features/video/components/clipCard";
import { GridSkeleton } from "@/features/video/components/gridSkeleton";
import { Button } from "@/components/ui/button";

function ExplorePage() {
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePublicClipList();

  const clips = data?.pages.flatMap((item) => item.result) ?? [];

  return (
    <main className="w-full min-h-screen max-w-7xl mx-auto px-4 py-16">
      <section className="w-full">
        {isLoading ? (
          <GridSkeleton />
        ) : error ? (
          <div>클립을 가져오는 중 오류가 발생했습니다.</div>
        ) : clips.length === 0 ? (
          <div>클립이 없습니다.</div>
        ) : (
          <>
            <ul className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {clips.map((video) => (
                <ClipCard key={video.id} video={video} />
              ))}
            </ul>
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
        )}
      </section>
    </main>
  );
}

export default ExplorePage;
