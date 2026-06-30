"use client";

import { usePublicClipList } from "@/features/video/api/video";
import ClipCard from "@/features/video/components/clipCard";
import { GridSkeleton } from "@/features/video/components/gridSkeleton";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/emptyState";
import { Clapperboard, TriangleAlert } from "lucide-react";
import Link from "next/link";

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
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight">둘러보기</h1>
        <p className="mt-2 text-muted-foreground">
          다른 사람들이 잘라낸 순간들을 둘러보세요.
        </p>
      </header>
      <section className="w-full">
        {isLoading ? (
          <GridSkeleton />
        ) : error ? (
          <EmptyState
            icon={<TriangleAlert className="size-10" />}
            title={"클립을 불러오지 못했어요"}
            description="잠시 후 다시 시도해주세요"
          />
        ) : clips.length === 0 ? (
          <EmptyState
            icon={<Clapperboard className="size-10" />}
            title={"아직 공개된 클립이 없어요"}
            description="첫 번째 클립을 만들어보세요"
            action={
              <Button asChild>
                <Link href="/">클립 만들기</Link>
              </Button>
            }
          />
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
