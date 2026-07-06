import { Video, VideoRequest } from "@/features/video/types/video";
import instance from "@/lib/axios";
import { ApiErrorBody } from "@/lib/api";
import { systemStore } from "@/stores/systemStore";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AxiosError, AxiosResponse } from "axios";

export const videoKeys = {
  all: ["video"] as const,
  list: () => [...videoKeys.all, "list"] as const,
  publicList: () => [...videoKeys.all, "public"] as const,
};

// ── 전송 계층 (axios, 모듈 비공개) ──
const clipListFetcher = async (): Promise<{ data: Video[] }> =>
  await instance.get("/video").then((res) => res.data);

const publicClipFetcher = async (
  cursor: number | null,
): Promise<{ result: Video[]; nextCursor: number | null }> =>
  await instance
    .get("/video/public", { params: cursor != null ? { cursor } : undefined })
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

  return { data: data?.data, error, isLoading, isFetching, refetch };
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

export const useToggleClipPublic = () => {
  const queryClient = useQueryClient();
  return useMutation<
    AxiosResponse,
    AxiosError<ApiErrorBody>,
    { id: number; isPublic: boolean }
  >({
    mutationFn: ({ id, isPublic }) => toggleClipPublic(id, isPublic),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: videoKeys.list() }),
    onError: toastApiError("공개 설정 변경에 실패했습니다. 다시 시도해주세요"),
  });
};

export const usePublicClipList = () => {
  return useInfiniteQuery({
    queryKey: videoKeys.publicList(),
    queryFn: ({ pageParam }) => publicClipFetcher(pageParam),
    initialPageParam: null as number | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
};
