import type {
  ClipListQuery,
  ExploreQuery,
  SavedListQuery,
} from "../types/video";

export const videoKeys = {
  all: ["video"] as const,
  // `lists()`는 **접두어**이고 `list(query)`는 그 아래 조합 하나다. 무효화·취소·일괄
  // 갱신은 조합 전부에 걸려야 하므로 `lists()`를 쓴다 — 거기에 완성된 키를 주면
  // 「이름순으로 보던 캐시」가 안 지워진다.
  lists: () => [...videoKeys.all, "list"] as const,
  list: (query: ClipListQuery) => [...videoKeys.lists(), query] as const,
  publicList: (query: Partial<ExploreQuery> = {}) =>
    [...videoKeys.all, "public", query] as const,
  detail: (id: number) => [...videoKeys.all, "detail", id] as const,
  bookmarked: () => [...videoKeys.all, "bookmarked"] as const,
  bookmarkedList: (query: SavedListQuery) =>
    [...videoKeys.bookmarked(), query] as const,
  liked: () => [...videoKeys.all, "liked"] as const,
  likedList: (query: SavedListQuery) =>
    [...videoKeys.liked(), query] as const,
};
