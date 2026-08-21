import { videoKeys } from "@/features/video/api/video.keys";
import { Video, VideoRequest } from "@/features/video/types/video";
import { ApiErrorBody, ApiResponse } from "@/lib/api";
import instance, { toastApiError } from "@/lib/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError, AxiosResponse } from "axios";

// ── 전송 계층 (axios, 모듈 비공개) ──
// 타입 인자는 반환 타입이 아니라 **axios 호출에** 붙인다 — 근거는 `rules.md` R12.

const clipListFetcher = async (): Promise<ApiResponse<Video[]>> =>
  await instance.get<ApiResponse<Video[]>>("/video").then((res) => res.data);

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
    // 공개 여부가 바뀌면 `/explore` 목록과 상세(비공개는 404)가 더 이상 유효하지
    // 않다. `videoKeys.all`은 `["video"]` **접두어**라 `bookmarked`까지 네 캐시
    // 전부에 걸린다 — 넓게 잡은 건 의도다. 비용은 낮다: 무효화는 **활성 쿼리만**
    // 즉시 재조회하고 나머지는 stale 표시에 그치는데, 이 훅이 눌리는 `/me`에
    // 활성인 건 `list`·`bookmarked` 둘뿐이다(`publicList`·`detail`은 다음 마운트).
    onSettled: () => queryClient.invalidateQueries({ queryKey: videoKeys.all }),
  });
};
