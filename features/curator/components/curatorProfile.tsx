"use client";

import CuratorAvatar from "@/components/curator-avatar";
import EmptyState from "@/components/empty-state";
import CustomSpinner from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { usePublicClipList } from "@/features/video/api/public-list";
import ClipCard from "@/features/video/components/clip-card";
import { Clapperboard, Pencil, TriangleAlert } from "lucide-react";
import { CuratorProfile } from "../types/curator";
import Link from "next/link";
import useSession from "@/hooks/useSession";

interface CuratorProfileProps {
  curator: CuratorProfile;
  clipCount: number;
}

function CuratorProfileView({ curator, clipCount }: CuratorProfileProps) {
  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    error,
  } = usePublicClipList({ curatorId: curator.id });
  const { session } = useSession();
  const isMine = session.isLoggedIn && session.userId === curator.id;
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
            <p className="font-medium text-muted-foreground">
              {curator.description}
            </p>
          )}

          <div className="flex text-sm gap-2">
            <span className="font-medium ">클립 수</span>
            <div className="text-muted-foreground">{clipCount}</div>
          </div>
        </div>

        {isMine && (
          <Link
            href="/me"
            className="mt-1 inline-flex w-fit items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            <Pencil className="size-4" />
            프로필 편집
          </Link>
        )}
      </header>

      {clipCount === 0 ? (
        <EmptyState
          icon={<Clapperboard className="size-10" />}
          title={"아직 공개한 클립이 없어요"}
          description="공개된 클립이 생기면 여기에 표시돼요"
        />
      ) : isLoading ? (
        <CustomSpinner />
      ) : error ? (
        <EmptyState
          icon={<TriangleAlert className="size-10" />}
          title={"클립을 불러오지 못했어요"}
          description="잠시 후 다시 시도해주세요"
        />
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clips?.map((clip) => (
              <ClipCard key={clip.id} publicClip={clip} />
            ))}
          </ul>

          {hasNextPage && (
            <div className="flex justify-center py-8">
              <Button
                variant="outline"
                size="lg"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? "불러오는 중…" : "더 보기"}
              </Button>
            </div>
          )}
        </>
      )}
    </>
  );
}

export default CuratorProfileView;
