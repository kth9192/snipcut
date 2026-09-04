/* design.md 준수 · 패밀리: 도구·관리 */
"use client";

import ClipList from "@/features/video/components/clip-list";
import { useVideoControl } from "@/features/video/hooks/use-video-control";
import { Video } from "@/features/video/types/video";
import { useRouter } from "next/navigation";
import React from "react";

function MyClipsPage() {
  const router = useRouter();
  const { loadClip } = useVideoControl();

  //TODO: me엔 플레이어가 없다 — 구간을 싣고 홈(워크스페이스)으로 보낸다. or 플레이어를 통한 편집기능을 신설한다.
  const handleEdit = (video: Video) => {
    loadClip(video);
    router.push("/");
  };

  return (
    <section>
      {/* 레일이 없어졌으므로 제목은 페이지가 말한다(`plan.md` ④). */}
      <h1 className="text-2xl font-semibold tracking-tight">내 클립</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        비공개 클립까지 전부 보여요. 편집은 홈에서 이어집니다.
      </p>
      <div className="mt-6">
        <ClipList onSelect={handleEdit} />
      </div>
    </section>
  );
}

export default MyClipsPage;
