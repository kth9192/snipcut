import type { ExploreQuery } from "../types/video";

export const videoKeys = {
  all: ["video"] as const,
  list: () => [...videoKeys.all, "list"] as const,
  publicList: (query: ExploreQuery = {}) =>
    [...videoKeys.all, "public", query] as const,
  like: () => [...videoKeys.all, "like"],
};
