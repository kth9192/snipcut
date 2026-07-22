import { useQuery } from "@tanstack/react-query";
import { curatorKeys } from "./curator.keys";
import { parseCuratorProfile, CuratorProfile } from "../types/curator";
import instance from "@/lib/axios";

const curatorProfileFetcher = async (id: string): Promise<CuratorProfile> => {
  const { result } = (await instance(`/curator/${id}`)).data;

  return parseCuratorProfile(result);
};

export const useCuratorProfile = (id: string) => {
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: curatorKeys.profile(id),
    queryFn: () => curatorProfileFetcher(id),
    retry: false,
  });

  return { data, error, isLoading, isFetching, refetch };
};
