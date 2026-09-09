/* design.md 준수 · 패밀리: 도구·관리 */
"use client";

import ClipsFilter from "@/app/me/clips/clips-filter";
import ClipList from "@/features/video/components/clip-list";
import { useVideoControl } from "@/features/video/hooks/use-video-control";
import { ClipListQuerySchema, Video } from "@/features/video/types/video";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense } from "react";

/**
 * `useSearchParams`를 쓰는 부분은 Suspense 안에 둔다 — 밖에 두면 이 페이지 전체가
 * 정적 렌더에서 빠져나가야 해서 빌드가 막는다. 제목·설명은 쿼리와 무관하므로 밖에 남긴다.
 */
function ClipsSection() {
  const router = useRouter();
  const params = useSearchParams();
  const { loadClip } = useVideoControl();

  // 필드마다 catch가 있어 던지지 않는다 — 이상한 파라미터는 기본값으로 떨어진다.
  const query = ClipListQuerySchema.parse(Object.fromEntries(params));

  //TODO: me엔 플레이어가 없다 — 구간을 싣고 홈(워크스페이스)으로 보낸다. or 플레이어를 통한 편집기능을 신설한다.
  const handleEdit = (video: Video) => {
    loadClip(video);
    router.push("/");
  };

  return (
    <>
      <ClipsFilter query={query} />
      <div className="mt-6">
        <ClipList onSelect={handleEdit} query={query} />
      </div>
    </>
  );
}

function MyClipsPage() {
  return (
    <section>
      {/* 레일이 없어졌으므로 제목은 페이지가 말한다(`plan.md` ④). */}
      <h1 className="text-2xl font-semibold tracking-tight">내 클립</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        비공개 클립까지 전부 보여요. 편집은 홈에서 이어집니다.
      </p>
      <div className="mt-6">
        <Suspense>
          <ClipsSection />
        </Suspense>
      </div>
    </section>
  );
}

export default MyClipsPage;
