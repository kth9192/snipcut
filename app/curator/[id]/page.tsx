"use client";

import CustomSpinner from "@/components/spinner";
import { useCuratorProfile } from "@/features/curator/api/curator";
import { usePublicClipList } from "@/features/video/api/video";
import { useParams } from "next/navigation";

function CuratorProfilePage() {
  const params = useParams<{ id: string }>();

  const {
    data: curator,
    isLoading: curatorLoading,
    error: curatorErr,
  } = useCuratorProfile(params.id);

  const {
    data: clips,
    isLoading: clipsLoading,
    error: clipsErr,
  } = usePublicClipList(params.id);

  return (
    <main className="flex flex-col">
      {curatorLoading ? (
        <CustomSpinner />
      ) : curatorErr ? (
        <div>불러오기 실패</div>
      ) : (
        <div className="">{curator?.name}</div>
      )}

      <ol>{}</ol>
    </main>
  );
}

export default CuratorProfilePage;
