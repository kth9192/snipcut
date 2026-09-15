"use client";

import React from "react";
import { ClipListQuery } from "../../types/video";
import { useVideoClipList } from "../../api/clip-list";
import EmptyState from "@/components/empty-state";
import { Clapperboard, SearchX, TriangleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import MyClipCard from "./my-clip-card";
import { GridSkeleton } from "./grid-skeleton";

interface ClipCardListProps {
  query: ClipListQuery;
}

function ClipCardList({ query }: ClipCardListProps) {
  const { clips, isLoading, error } = useVideoClipList(query);

  const isFiltered = query.isPublic !== undefined;

  if (error)
    return (
      <EmptyState
        icon={<TriangleAlertIcon />}
        title="클립을 불러오지 못했어요"
        description="잠시 후 다시 시도해주세요"
      />
    );
  return (
    <>
      {isLoading ? (
        <GridSkeleton />
      ) : clips.length > 0 ? (
        <ol className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clips.map((clip) => (
            <MyClipCard key={clip.id} clip={clip} />
          ))}
        </ol>
      ) : isFiltered ? (
        <EmptyState
          icon={<SearchX className="size-10" />}
          title="조건에 맞는 클립이 없어요"
          description="다른 필터로 찾아보세요"
          action={
            <Button asChild variant={"outline"}>
              <Link href={"/me/clips"}>필터 해제</Link>
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={<Clapperboard />}
          title="아직 클립이 없어요"
          description="첫 클립을 만들어보세요"
        />
      )}
    </>
  );
}

export default ClipCardList;
