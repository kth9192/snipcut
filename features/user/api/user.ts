import { useQuery } from "@tanstack/react-query";
import { userKeys } from "./user.keys";
import { createInfluenceProfile, InfluenceProfile } from "../types/user";
import instance from "@/lib/axios";

const influenceInfoFetcher = async (id: string): Promise<InfluenceProfile> => {
  const { result } = (await instance(`/user/${id}`)).data;

  return createInfluenceProfile(result);
};

export const useInfluenceInfo = (id: string) => {
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: userKeys.influence(id),
    queryFn: () => influenceInfoFetcher(id),
    retry: false,
  });

  return { data, error, isLoading, isFetching, refetch };
};
