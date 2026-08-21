import {
  PublicListCache,
  patchClipInLists,
} from "@/features/video/api/public-list";
import { videoKeys } from "@/features/video/api/video.keys";
import {
  ClipDetail,
  LikeToggleResult,
  PublicClip,
} from "@/features/video/types/video";
import { ApiErrorBody, ApiResponse } from "@/lib/api";
import instance, { toastApiError } from "@/lib/axios";
import {
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AxiosError } from "axios";

// ── 전송 계층 (axios, 모듈 비공개) ──
// 타입 인자는 반환 타입이 아니라 **axios 호출에** 붙인다 — 근거는 `rules.md` R12.

const clipDetailFetcher = async (
  id: number,
): Promise<ApiResponse<ClipDetail>> =>
  await instance
    .get<ApiResponse<ClipDetail>>(`/video/${id}`)
    .then((res) => res.data);

const patchClipDetail = (
  queryClient: QueryClient,
  id: number,
  patch: (clip: ClipDetail) => ClipDetail,
) =>
  queryClient.setQueryData<ApiResponse<ClipDetail>>(
    videoKeys.detail(id),
    (old) => old && { ...old, result: patch(old.result) },
  );

const toggleLike = async (
  id: number,
  isLike: boolean,
): Promise<ApiResponse<LikeToggleResult>> =>
  await instance
    .patch<ApiResponse<LikeToggleResult>>(`/video/${id}/like`, { isLike })
    .then((res) => res.data);

const toggleBookmark = async (
  id: number,
  isBookmark: boolean,
): Promise<ApiResponse<boolean>> =>
  await instance
    .patch<ApiResponse<boolean>>(`/video/${id}/bookmark`, { isBookmark })
    .then((res) => res.data);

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
    // 「좋아한 클립」 목록은 **낙관적으로 못 고친다** — 취소하면 항목이 통째로
    // 빠지고 다시 누르면 되살아나는데, 그건 위 `optimistic`의 ±1 보정으로 표현되는
    // 종류가 아니다(위치도 서버가 정한다). 그래서 여기만 무효화로 간다.
    // ⚠️ **`liked()` 키 하나만.** `all`이나 `publicList`를 넣으면 무한스크롤로
    // 쌓아둔 페이지를 전부 다시 받는다 — 위 `onSuccess` 주석과 같은 이유다.
    // 좋아요는 `/clip/[id]`에서만 눌리므로 이 시점에 `liked`는 비활성이다.
    // 즉 재조회가 아니라 stale 표시로 끝나고, `/me`로 돌아올 때 한 번 받는다.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: videoKeys.liked() }),
  });
};

export const useToggleBookmark = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<boolean>,
    AxiosError<ApiErrorBody>,
    { id: number; isBookmarked: boolean },
    { previousDetail?: ApiResponse<ClipDetail> }
  >({
    mutationFn: ({ id, isBookmarked }) => toggleBookmark(id, isBookmarked),
    onMutate: async ({ id, isBookmarked }) => {
      await queryClient.cancelQueries({ queryKey: videoKeys.detail(id) });

      const previousDetail = queryClient.getQueryData<ApiResponse<ClipDetail>>(
        videoKeys.detail(id),
      );

      const optimistic = (clip: ClipDetail): ClipDetail => ({
        ...clip,
        isBookmarked,
      });

      patchClipDetail(queryClient, id, optimistic);

      return { previousDetail };
    },
    onError: (error, { id }, context) => {
      if (context?.previousDetail) {
        queryClient.setQueryData(videoKeys.detail(id), context.previousDetail);
      }

      toastApiError("북마크 변경에 실패했습니다. 다시 시도해주세요")(error);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: videoKeys.bookmarked() }),
  });
};

export const useClipDetail = (id: number, initialClip: ClipDetail) =>
  useQuery({
    queryKey: videoKeys.detail(id),
    queryFn: () => clipDetailFetcher(id),
    initialData: { result: initialClip },
    staleTime: 60 * 1000,
  });
