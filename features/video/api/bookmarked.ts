import { videoKeys } from "@/features/video/api/video.keys";
import { PublicClip, SavedListQuery } from "@/features/video/types/video";
import { ApiListResponse } from "@/lib/api";
import instance from "@/lib/axios";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";

// ── 전송 계층 (axios, 모듈 비공개) ──
// 타입 인자는 반환 타입이 아니라 **axios 호출에** 붙인다 — 근거는 `rules.md` R20.

const getBookmarkedList = async (
  query: SavedListQuery,
  cursor: number | null,
): Promise<ApiListResponse<PublicClip[]>> =>
  await instance
    .get<ApiListResponse<PublicClip[]>>("/video/bookmarked", {
      params: {
        sort: query.sort,
        ...(query.title ? { title: query.title } : undefined),
        ...(cursor != null ? { cursor } : undefined),
      },
    })
    .then((res) => res.data);

export const useBookmarkedList = (query: SavedListQuery) => {
  const {
    data,
    error,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: videoKeys.bookmarkedList(query),
    queryFn: ({ pageParam }) => getBookmarkedList(query, pageParam),
    initialPageParam: null as number | null,
    getNextPageParam: (last) => last.meta.nextCursor ?? undefined,
    placeholderData: keepPreviousData,
    retry: false,
  });

  return {
    clips: data?.pages.flatMap((p) => p.result) ?? [],
    error,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};
