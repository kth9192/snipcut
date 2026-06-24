import instance from "@/lib/axios";
import { Video, VideoRequest } from "@/features/video/types/video";
import { AxiosResponse } from "axios";
import { useQuery } from "@tanstack/react-query";

export const VIDEO_CLIP_LIST_KEY = ["videoClipList"] as const;

const clipListFetcher = async (): Promise<{ data: Video[] }> =>
  await instance.get("/video").then((res) => res.data);

export const uploadVideoClip = async (
  videoObj: VideoRequest,
): Promise<AxiosResponse> => {
  return await instance.post(
    "/video",
    { data: videoObj },
    {
      headers: { "Content-Type": `application/json` },
    },
  );
};

export const useVideoClipList = () => {
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: VIDEO_CLIP_LIST_KEY,
    queryFn: clipListFetcher,
  });

  return { data: data?.data, error, isLoading, isFetching, refetch };
};

export const removeVideoClip = async (id: number): Promise<AxiosResponse> => {
  return await instance.delete(`/video/${id}`);
};

export const toggleClipPublic = async (
  id: number,
  isPublic: boolean,
): Promise<AxiosResponse> => await instance.patch(`/video/${id}`, { isPublic });
