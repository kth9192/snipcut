"use client";

import React from "react";
import { ExploreQuery } from "../types/video";
import { usePublicClipList } from "../api/public-list";
import { GridSkeleton } from "./grid-skeleton";
import EmptyState from "@/components/empty-state";
import { Clapperboard, SearchX, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import ClipCard from "./clip-card";

interface ExploreListProps {
  query: ExploreQuery;
}

function ExploreList({ query }: ExploreListProps) {
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePublicClipList(query);

  const clips = data?.pages.flatMap((item) => item.result) ?? [];
  const isFiltered = Boolean(query.curatorId || query.title);

  return (
    <>
      {isLoading ? (
        <GridSkeleton />
      ) : error ? (
        <EmptyState
          icon={<TriangleAlert className="size-10" />}
          title={"클립을 불러오지 못했어요"}
          description="잠시 후 다시 시도해주세요"
        />
      ) : clips.length === 0 && isFiltered ? (
        <EmptyState
          icon={<SearchX className="size-10" />}
          title={"조건에 맞는 클립이 없어요"}
          description="다른 검색어나 큐레이터로 찾아보세요"
          action={
            <Button asChild variant="outline">
              <Link href="/explore">필터 해제</Link>
            </Button>
          }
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
          <ol className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clips.map((video) => (
              <ClipCard key={video.id} publicClip={video} />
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
      )}
    </>
  );
}

export default ExploreList;
