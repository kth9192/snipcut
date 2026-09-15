import { videoKeys } from "@/features/video/api/video.keys";
import {
  ClipListQuery,
  DEFAULT_CLIP_LIST_QUERY,
  Video,
  VideoRequest,
} from "@/features/video/types/video";
import { ApiErrorBody, ApiResponse } from "@/lib/api";
import instance, { toastApiError } from "@/lib/axios";
import { useSystemStore } from "@/stores/systemStore";
import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { AxiosError, AxiosResponse } from "axios";

// ── 전송 계층 (axios, 모듈 비공개) ──
// 타입 인자는 반환 타입이 아니라 **axios 호출에** 붙인다 — 근거는 `rules.md` R12.

export type ClipListCache = InfiniteData<ApiResponse<Video[]>>;

const clipListFetcher = async (
  cursor: number | null,
  query: ClipListQuery,
): Promise<ApiResponse<Video[]>> =>
  await instance
    .get<ApiResponse<Video[]>>("/video/my", {
      params: {
        sort: query.sort,
        order: query.order,
        // 「전체」는 파라미터를 안 보내는 것으로 표현한다 — 서버도 `undefined`면
        // 필터를 안 건다. `false`를 흘리면 「비공개만」이 된다.
        ...(query.isPublic !== undefined
          ? { isPublic: query.isPublic }
          : undefined),
        ...(cursor != null ? { cursor } : undefined),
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

export const useVideoClipList = (
  query: ClipListQuery = DEFAULT_CLIP_LIST_QUERY,
) => {
  const {
    data,
    error,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: videoKeys.list(query),
    queryFn: ({ pageParam }) => clipListFetcher(pageParam, query),
    initialPageParam: null as number | null,
    getNextPageParam: (last) => last.meta?.nextCursor ?? undefined,
    retry: false,
  });

  return {
    clips: data?.pages.flatMap((p) => p.result) ?? [],
    error,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  };
};

export const useUploadClip = () => {
  const queryClient = useQueryClient();
  return useMutation<AxiosResponse, AxiosError<ApiErrorBody>, VideoRequest>({
    mutationFn: uploadVideoClip,
    onSuccess: (_data, variable) => {
      const chars = [...variable.name];
      const processedName =
        chars.length > 19
          ? chars.slice(0, 19).join("").concat("…")
          : variable.name;

      queryClient.invalidateQueries({ queryKey: videoKeys.lists() });
      useSystemStore.getState().showToast(`「${processedName}」 저장됨`);
    },
    onError: toastApiError("저장에 실패했습니다. 다시 시도해주세요"),
  });
};

export const useRemoveClip = () => {
  const queryClient = useQueryClient();
  return useMutation<AxiosResponse, AxiosError<ApiErrorBody>, number>({
    mutationFn: removeVideoClip,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: videoKeys.lists() }),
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
    { previous: [QueryKey, ClipListCache | undefined][] }
  >({
    mutationFn: ({ id, isPublic }) => toggleClipPublic(id, isPublic),
    onMutate: async ({ id, isPublic }) => {
      // 진행 중인 재조회가 낙관적 값을 덮어쓰지 않도록 먼저 취소
      await queryClient.cancelQueries({ queryKey: videoKeys.lists() });

      // ⚠️ 단수형(`getQueryData`·`setQueryData`)을 쓰면 안 된다 — 그건 **정확 일치**라
      // 정렬·필터가 키에 붙은 뒤로는 활성 캐시와 안 맞는다. `setQueryData`는 없는 키에
      // 써도 에러가 없어서 낙관적 갱신이 **소리 없이 죽고**, 위 주석의 "눌러도 반응
      // 없는데 공개는 됨"으로 돌아간다. 복수형은 접두어에 걸리는 조합을 전부 갱신한다.
      const previous = queryClient.getQueriesData<ClipListCache>({
        queryKey: videoKeys.lists(),
      });

      queryClient.setQueriesData<ClipListCache>(
        { queryKey: videoKeys.lists() },
        (old) =>
          old && {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              result: page.result.map((video) =>
                video.id === id ? { ...video, isPublic } : video,
              ),
            })),
          },
      );

      return { previous };
    },
    onError: (error, _variables, context) => {
      // 조합마다 되돌린다. 스냅샷을 찍은 키에만 쓰므로 그 사이 새로 생긴 캐시는
      // 건드리지 않는다.
      context?.previous.forEach(([key, snapshot]) => {
        queryClient.setQueryData(key, snapshot);
      });
      toastApiError("공개 설정 변경에 실패했습니다. 다시 시도해주세요")(error);
    },
    // 공개 여부가 바뀌면 `/explore` 목록과 상세(비공개는 404)가 더 이상 유효하지
    // 않다. `videoKeys.all`은 `["video"]` **접두어**라 `bookmarked`까지 네 캐시
    // 전부에 걸린다 — 넓게 잡은 건 의도다. 바뀐 건 비용 쪽이다: `list`·`bookmarked`가
    // 무한쿼리가 되면서 **활성 쿼리 재조회 = 쌓아둔 페이지를 전부 다시 받기**가 됐고,
    // 이 훅이 눌리는 `/me`에 활성인 게 바로 그 둘이다. 예전엔 「둘뿐이라 싸다」였는데
    // 지금은 「둘이라서 비싸다」다(`clip-detail.ts`의 `useToggleLike`가 같은 이유로
    // 목록 무효화를 피한다). 그래서 `refetchType: "none"` — stale 표시만 하고 다음
    // 마운트에서 받는다. 화면의 `isPublic`은 위 낙관적 갱신이 이미 맞췄고, 실패하면
    // `onError`가 되돌리므로 즉시 재조회로 확인할 것이 없다.
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: videoKeys.all,
        refetchType: "none",
      }),
  });
};
