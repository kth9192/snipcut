import { PublicClip, Video, VideoRequest } from "@/features/video/types/video";
import { videoKeys } from "@/features/video/api/video.keys";
import instance from "@/lib/axios";
import { ApiErrorBody, ApiResponse } from "@/lib/api";
import { systemStore } from "@/stores/systemStore";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AxiosError, AxiosResponse } from "axios";

// ── 전송 계층 (axios, 모듈 비공개) ──
const clipListFetcher = async (): Promise<ApiResponse<Video[]>> =>
  await instance.get("/video").then((res) => res.data);

const publicClipFetcher = async (
  cursor: number | null,
  userId?: string,
): Promise<ApiResponse<PublicClip[]>> =>
  await instance
    .get("/video/public", {
      params: {
        ...(cursor != null ? { cursor } : undefined),
        ...(userId ? { userId } : {}),
      },
    })
    .then((res) => res.data);

const uploadVideoClip = async (
  videoObj: VideoRequest,
): Promise<AxiosResponse> =>
  await instance.post(
    "/video",
    { data: videoObj },
    { headers: { "Content-Type": "application/json" } },
  );

const removeVideoClip = async (id: number): Promise<AxiosResponse> =>
  await instance.delete(`/video/${id}`);

const toggleClipPublic = async (
  id: number,
  isPublic: boolean,
): Promise<AxiosResponse> => await instance.patch(`/video/${id}`, { isPublic });

// 뮤테이션 공통 에러 토스트 (401은 axios 인터셉터가 전역 처리하므로 skip)
const toastApiError =
  (fallback: string) => (error: AxiosError<ApiErrorBody>) => {
    if (error.response?.status === 401) return;
    systemStore.getState().showToast(error.response?.data?.message ?? fallback);
  };

export const useVideoClipList = () => {
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: videoKeys.list(),
    queryFn: clipListFetcher,
    retry: false,
  });

  return { data: data?.result, error, isLoading, isFetching, refetch };
};

export const useUploadClip = () => {
  const queryClient = useQueryClient();
  return useMutation<AxiosResponse, AxiosError<ApiErrorBody>, VideoRequest>({
    mutationFn: uploadVideoClip,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: videoKeys.list() }),
    onError: toastApiError("저장에 실패했습니다. 다시 시도해주세요"),
  });
};

export const useRemoveClip = () => {
  const queryClient = useQueryClient();
  return useMutation<AxiosResponse, AxiosError<ApiErrorBody>, number>({
    mutationFn: removeVideoClip,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: videoKeys.list() }),
    onError: toastApiError("삭제에 실패했습니다. 다시 시도해주세요"),
  });
};

/**
 * 공개 토글은 **낙관적 갱신**이 필수다. 스위치가 `checked={video.isPublic}`로 서버
 * 상태에 종속돼 있어, 갱신을 서버 응답까지 미루면 PATCH 왕복 + 목록 재조회 왕복이
 * 끝나야 스위치가 움직인다 → 배포 환경에서 "눌러도 반응 없는데 공개는 됨"으로 보였다.
 */
export const useToggleClipPublic = () => {
  const queryClient = useQueryClient();
  return useMutation<
    AxiosResponse,
    AxiosError<ApiErrorBody>,
    { id: number; isPublic: boolean },
    { previous?: ApiResponse<Video[]> }
  >({
    mutationFn: ({ id, isPublic }) => toggleClipPublic(id, isPublic),
    onMutate: async ({ id, isPublic }) => {
      // 진행 중인 재조회가 낙관적 값을 덮어쓰지 않도록 먼저 취소
      await queryClient.cancelQueries({ queryKey: videoKeys.list() });

      const previous = queryClient.getQueryData<ApiResponse<Video[]>>(
        videoKeys.list(),
      );

      queryClient.setQueryData<ApiResponse<Video[]>>(
        videoKeys.list(),
        (old) =>
          old && {
            ...old,
            result: old.result.map((video) =>
              video.id === id ? { ...video, isPublic } : video,
            ),
          },
      );

      return { previous };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(videoKeys.list(), context.previous);
      }
      toastApiError("공개 설정 변경에 실패했습니다. 다시 시도해주세요")(error);
    },
    // 공개 여부가 바뀌면 `/explore` 목록도 더 이상 유효하지 않다
    onSettled: () => queryClient.invalidateQueries({ queryKey: videoKeys.all }),
  });
};

export const usePublicClipList = (userId?: string) => {
  return useInfiniteQuery({
    queryKey: videoKeys.publicList(userId),
    queryFn: ({ pageParam }) => publicClipFetcher(pageParam, userId),
    initialPageParam: null as number | null,
    getNextPageParam: (last) => last.meta?.nextCursor ?? undefined,
  });
};
