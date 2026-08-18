import {
  ClipDetail,
  ExploreQuery,
  LikeToggleResult,
  PublicClip,
  Video,
  VideoRequest,
} from "@/features/video/types/video";
import { videoKeys } from "@/features/video/api/video.keys";
import instance, { toastApiError } from "@/lib/axios";
import { ApiErrorBody, ApiResponse } from "@/lib/api";
import {
  InfiniteData,
  QueryClient,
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
  query?: ExploreQuery,
): Promise<ApiResponse<PublicClip[]>> =>
  await instance
    .get("/video/public", {
      params: {
        ...(cursor != null ? { cursor } : undefined),
        ...query,
      },
    })
    .then((res) => res.data);

const clipDetailFetcher = async (
  id: number,
): Promise<ApiResponse<ClipDetail>> =>
  await instance.get(`/video/${id}`).then((res) => res.data);

const patchClipDetail = (
  queryClient: QueryClient,
  id: number,
  patch: (clip: ClipDetail) => ClipDetail,
) =>
  queryClient.setQueryData<ApiResponse<ClipDetail>>(
    videoKeys.detail(id),
    (old) => old && { ...old, result: patch(old.result) },
  );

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

const toggleLike = async (
  id: number,
  isLike: boolean,
): Promise<ApiResponse<LikeToggleResult>> =>
  await instance.patch(`/video/${id}/like`, { isLike }).then((res) => res.data);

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

export const usePublicClipList = (query: ExploreQuery = {}) => {
  return useInfiniteQuery({
    queryKey: videoKeys.publicList(query),
    queryFn: ({ pageParam }) => publicClipFetcher(pageParam, query),
    initialPageParam: null as number | null,
    getNextPageParam: (last) => last.meta?.nextCursor ?? undefined,
    retry: false,
  });
};

type PublicListCache = InfiniteData<ApiResponse<PublicClip[]>>;

/**
 * explore 목록 캐시는 필터(`ExploreQuery`)마다 키가 갈려서 같은 클립이 여러 캐시에
 * 동시에 들어 있다. 홈에서 누른 좋아요가 큐레이터 페이지에서 안 눌린 상태로 보이지
 * 않도록, 정확한 키 하나가 아니라 `publicList` 접두어에 걸리는 전부를 함께 고친다.
 */
const patchClipInLists = (
  queryClient: QueryClient,
  id: number,
  patch: (clip: PublicClip) => PublicClip,
) =>
  queryClient.setQueriesData<PublicListCache>(
    { queryKey: videoKeys.publicList() },
    (old) =>
      old && {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          result: page.result.map((clip) =>
            clip.id === id ? patch(clip) : clip,
          ),
        })),
      },
  );

export const useToggleLike = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<LikeToggleResult>,
    AxiosError<ApiErrorBody>,
    { id: number; isLiked: boolean },
    {
      previousLists: [readonly unknown[], PublicListCache | undefined][];
      previousDetail?: ApiResponse<ClipDetail>;
    }
  >({
    mutationFn: ({ id, isLiked }) => toggleLike(id, isLiked),
    onMutate: async ({ id, isLiked }) => {
      // 진행 중인 재조회가 낙관적 값을 덮어쓰지 않도록 먼저 취소

      await Promise.all([
        queryClient.cancelQueries({ queryKey: videoKeys.publicList() }),
        queryClient.cancelQueries({ queryKey: videoKeys.detail(id) }),
      ]);

      //목록은 필터마다 키가 갈려 [키, 값]배열, 상세는 키가 하나라 값 하나다
      const previousLists = queryClient.getQueriesData<PublicListCache>({
        queryKey: videoKeys.publicList(),
      });

      const previousDetail = queryClient.getQueryData<ApiResponse<ClipDetail>>(
        videoKeys.detail(id),
      );

      const optimistic = <T extends PublicClip>(clip: T): T => ({
        ...clip,
        isLiked,
        likeCount: clip.likeCount + (isLiked ? 1 : -1),
      });

      patchClipInLists(queryClient, id, optimistic);
      patchClipDetail(queryClient, id, optimistic);

      return { previousLists, previousDetail };
    },

    // 서버가 확정한 값으로 덮는다. 낙관적 ±1은 그 사이 남이 누른 좋아요를 모르기
    // 때문에 조금씩 어긋난다. 목록 전체 무효화(`invalidateQueries`)는 무한스크롤로
    // 쌓아둔 페이지를 전부 다시 받게 되므로 좋아요처럼 잦은 액션에는 쓰지 않는다.
    onSuccess: ({ result }) => {
      const confirmed = <T extends PublicClip>(clip: T): T => ({
        ...clip,
        isLiked: result.isLike,
        likeCount: result.likeCount,
      });

      patchClipInLists(queryClient, result.videoId, confirmed);
      patchClipDetail(queryClient, result.videoId, confirmed);
    },
    onError: (error, { id }, context) => {
      context?.previousLists.forEach(([key, data]) =>
        queryClient.setQueryData(key, data),
      );

      if (context?.previousDetail) {
        queryClient.setQueryData(videoKeys.detail(id), context.previousDetail);
      }

      toastApiError("좋아요 변경에 실패했습니다. 다시 시도해주세요")(error);
    },
  });
};

export const useClipDetail = (id: number, initialClip: ClipDetail) =>
  useQuery({
    queryKey: videoKeys.detail(id),
    queryFn: () => clipDetailFetcher(id),
    initialData: { result: initialClip },
    staleTime: 60 * 1000,
  });
