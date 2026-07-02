import { Video, VideoRequest } from "@/features/video/types/video";
import instance from "@/lib/axios";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AxiosResponse } from "axios";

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
  return useMutation({
    mutationFn: uploadVideoClip,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: videoKeys.list() }),
  });
};

export const useRemoveClip = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeVideoClip,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: videoKeys.list() }),
  });
};

export const useToggleClipPublic = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isPublic }: { id: number; isPublic: boolean }) =>
      toggleClipPublic(id, isPublic),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: videoKeys.list() }),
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
