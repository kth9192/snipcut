/* design.md 준수 · 패밀리: 도구·관리 */
import LikedList from "@/features/video/components/grid/liked-list";
import React from "react";

function MyLikedPage() {
  return (
    <section>
      {/* 레일이 없어졌으므로 제목은 페이지가 말한다(`plan.md` ④). */}
      <h1 className="text-2xl font-bold tracking-tight">좋아한 클립</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        내가 좋아요를 누른 클립이에요
      </p>
      <div className="mt-6">
        <LikedList />
      </div>
    </section>
  );
}

export default MyLikedPage;
