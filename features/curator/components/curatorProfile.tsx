"use client";

import CuratorAvatar from "@/components/curatorAvatar";
import CustomSpinner from "@/components/spinner";
import { usePublicClipList } from "@/features/video/api/video";
import ClipCard from "@/features/video/components/clipCard";
import { CuratorProfile } from "../types/curator";

interface CuratorProfileProps {
  curator: CuratorProfile;
  clipCount: number;
}

function CuratorProfileView({ curator, clipCount }: CuratorProfileProps) {
  const { data, isLoading } = usePublicClipList(curator.id);
  const clips = data?.pages.flatMap((p) => p.result);

  return (
    <>
      <header className="flex flex-col">
        <CuratorAvatar
          name={curator.name ?? ""}
          seed={curator.id ?? ""}
          className="size-24 text-2xl"
        />
        <div className="flex flex-col gap-2">
          <h1 className="font-bold ">{curator.name}</h1>
          {curator.description && (
            <p className="font-medium text-gray-300">{curator.description}</p>
          )}

          <div className="flex text-sm">
            <span className="font-medium ">클립 수</span>
            <div className="text-gray-300">{clipCount}</div>
          </div>
        </div>
      </header>

      {clipCount === 0 ? (
        <div>아직 공개한 클립이 없어요</div>
      ) : isLoading ? (
        <CustomSpinner />
      ) : (
        <ol>
          {clips?.map((clip) => (
            <ClipCard key={clip.id} publicClip={clip} showAuthor={false} />
          ))}
        </ol>
      )}
    </>
  );
}

export default CuratorProfileView;
