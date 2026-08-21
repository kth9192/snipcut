import { videoKeys } from "@/features/video/api/video.keys";
import { PublicClip } from "@/features/video/types/video";
import { ApiResponse } from "@/lib/api";
import instance from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

// ── 전송 계층 (axios, 모듈 비공개) ──
// 타입 인자는 반환 타입이 아니라 **axios 호출에** 붙인다 — 근거는 `rules.md` R12.

const getBookmarkedList = async (): Promise<ApiResponse<PublicClip[]>> =>
  await instance
    .get<ApiResponse<PublicClip[]>>("/video/bookmarked")
    .then((res) => res.data);

export const useBookmarkedList = () => {
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: videoKeys.bookmarked(),
    queryFn: getBookmarkedList,
    retry: false,
  });

  return { data: data?.result, error, isLoading, isFetching, refetch };
};
