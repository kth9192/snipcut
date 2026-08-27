/* design.md 준수 · 패밀리: 도구·관리 */
import LikedList from "@/features/video/components/liked-list";
import React from "react";

// 제목은 레일의 활성 탭이 말한다 — 여기서 `SectionLabel`을 또 쓰면 같은 말이 두 번이다.
// 남기는 건 라벨이 아니라 안내 문구뿐(허브는 섹션이 여럿이라 라벨이 여전히 필요하다).
function MyLikedPage() {
  return (
    <section>
      <p className="text-sm text-muted-foreground">
        내가 좋아요를 누른 클립이에요
      </p>
      <div className="mt-6">
        <LikedList />
      </div>
    </section>
  );
}

export default MyLikedPage;
