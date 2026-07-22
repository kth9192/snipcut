"use client";

import CustomSpinner from "@/components/spinner";
import { useInfluenceInfo } from "@/features/user/api/user";
import { usePublicClipList } from "@/features/video/api/video";
import { useParams } from "next/navigation";

function InfluencerPage() {
  const params = useParams<{ id: string }>();

  const {
    data: influence,
    isLoading: influenceLoading,
    error: influenceErr,
  } = useInfluenceInfo(params.id);

  const {
    data: clips,
    isLoading: clipsLoading,
    error: clipsErr,
  } = usePublicClipList(params.id);

  return (
    <main className="flex flex-col">
      {influenceLoading ? (
        <CustomSpinner />
      ) : influenceErr ? (
        <div>불러오기 실패</div>
      ) : (
        <div className="">{influence?.name}</div>
      )}

      <ol>{}</ol>
    </main>
  );
}

export default InfluencerPage;
