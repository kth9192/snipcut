import { videoKeys } from "@/features/video/api/video.keys";
import { PublicClip } from "@/features/video/types/video";
import { ApiResponse } from "@/lib/api";
import instance from "@/lib/axios";
import { useInfiniteQuery } from "@tanstack/react-query";

// ── 전송 계층 (axios, 모듈 비공개) ──
// 타입 인자는 반환 타입이 아니라 **axios 호출에** 붙인다 — 근거는 `rules.md` R12.

const getLikedList = async (
  cursor: number | null,
): Promise<ApiResponse<PublicClip[]>> =>
  await instance
    .get<ApiResponse<PublicClip[]>>("/video/liked", {
      params: {
        ...(cursor != null ? { cursor } : undefined),
      },
    })
    .then((res) => res.data);

export const useLikedList = () => {
  const {
    data,
    error,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: videoKeys.liked(),
    queryFn: ({ pageParam }) => getLikedList(pageParam),
    initialPageParam: null as number | null,
    getNextPageParam: (last) => last.meta?.nextCursor ?? undefined,
    retry: false,
  });

  return {
    clips: data?.pages.flatMap((p) => p.result) ?? [],
    error,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  };
};
