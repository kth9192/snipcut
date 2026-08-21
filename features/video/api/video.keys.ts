import type { ExploreQuery } from "../types/video";

export const videoKeys = {
  all: ["video"] as const,
  list: () => [...videoKeys.all, "list"] as const,
  publicList: (query: ExploreQuery = {}) =>
    [...videoKeys.all, "public", query] as const,
  detail: (id: number) => [...videoKeys.all, "detail", id] as const,
  bookmarked: () => [...videoKeys.all, "bookmarked"] as const,
  liked: () => [...videoKeys.all, "liked"] as const,
};
