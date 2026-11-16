"use client";

import EmptyState from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { PAGE_SIZE } from "@/lib/pagination";
import { Clapperboard, SearchX, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useVideoClipList } from "../../api/clip-list";
import { ClipListQuery } from "../../types/video";
import { GridSkeleton } from "./grid-skeleton";
import MyClipCard from "./my-clip-card";
import { useEffect } from "react";
import type { Route } from "next";

interface ClipCardListProps {
  query: ClipListQuery;
}

function ClipCardList({ query }: ClipCardListProps) {
  const router = useRouter();
  const params = useSearchParams();

  const { clips, isLoading, error, total, isPlaceholderData } =
    useVideoClipList(query);

  const isFiltered =
    query.isPublic !== undefined || query.title !== undefined;

  const totalPage = Math.ceil((total ?? 0) / PAGE_SIZE);
  const isFirst = query.page <= 1;
  const isLast = query.page >= totalPage;

  const hrefFor = (page: number): Route => {
    const searchParam = new URLSearchParams(params);

    if (page <= 1) searchParam.delete("page");
    else searchParam.set("page", String(page));

    const queryString = searchParam.toString();

    return queryString ? `/me/clips?${queryString}` : `/me/clips`;
  };

  const lastPageHref = hrefFor(totalPage);
  const isOutOfRange = totalPage > 0 && query.page > totalPage;

  useEffect(() => {
    if (isPlaceholderData || !isOutOfRange) return;

    router.replace(lastPageHref, { scroll: false });
  }, [isPlaceholderData, isOutOfRange, router, lastPageHref, totalPage]);

  if (isLoading) return <GridSkeleton />;

  if (error)
    return (
      <EmptyState
        icon={<TriangleAlertIcon />}
        title="클립을 불러오지 못했어요"
        description="잠시 후 다시 시도해주세요"
      />
    );

  if (clips.length === 0)
    return isFiltered ? (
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
    );

  return (
    <>
      <ol className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {clips.map((clip) => (
          <MyClipCard key={clip.id} clip={clip} />
        ))}
      </ol>
      <Pagination className="mt-8">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href={hrefFor(query.page - 1)}
              aria-disabled={isFirst}
              tabIndex={isFirst ? -1 : undefined}
            />
          </PaginationItem>

          <PaginationItem className="px-3 text-sm tabular-nums text-muted-foreground">
            {query.page} / {totalPage}
          </PaginationItem>

          <PaginationItem>
            <PaginationNext
              href={hrefFor(query.page + 1)}
              aria-disabled={isLast}
              tabIndex={isLast ? -1 : undefined}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </>
  );
}

export default ClipCardList;
