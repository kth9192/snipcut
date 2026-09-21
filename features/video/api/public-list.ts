import { videoKeys } from "@/features/video/api/video.keys";
import { ExploreQuery, PublicClip } from "@/features/video/types/video";
import { ApiListResponse } from "@/lib/api";
import instance from "@/lib/axios";
import {
  InfiniteData,
  QueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";

// ── 전송 계층 (axios, 모듈 비공개) ──
// 타입 인자는 반환 타입이 아니라 **axios 호출에** 붙인다 — 근거는 `rules.md` R20.

const publicClipFetcher = async (
  cursor: number | null,
  query?: Partial<ExploreQuery>,
): Promise<ApiListResponse<PublicClip[]>> =>
  await instance
    .get<ApiListResponse<PublicClip[]>>("/video/public", {
      params: {
        ...(cursor != null ? { cursor } : undefined),
        ...query,
      },
    })
    .then((res) => res.data);

export const usePublicClipList = (query: Partial<ExploreQuery> = {}) => {
  const {
    data,
    error,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: videoKeys.publicList(query),
    queryFn: ({ pageParam }) => publicClipFetcher(pageParam, query),
    initialPageParam: null as number | null,
    getNextPageParam: (last) => last.meta.nextCursor ?? undefined,
    retry: false,
  });

  const clips: PublicClip[] = data?.pages.flatMap((p) => p.result) ?? [];
  return {
    clips,
    error,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};

export type PublicListCache = InfiniteData<ApiListResponse<PublicClip[]>>;

/**
 * explore 목록 캐시는 필터(`ExploreQuery`)마다 키가 갈려서 같은 클립이 여러 캐시에
 * 동시에 들어 있다. 홈에서 누른 좋아요가 큐레이터 페이지에서 안 눌린 상태로 보이지
 * 않도록, 정확한 키 하나가 아니라 `publicList` 접두어에 걸리는 전부를 함께 고친다.
 */
export const patchClipInLists = (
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
