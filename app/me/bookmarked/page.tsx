/* design.md 준수 · 패밀리: 도구·관리 */
import BookmarkedList from "@/features/video/components/bookmarked-list";
import React from "react";

/* 북마크 — 남이 만든 것도 담기므로 「내 클립」과 다른 자리다. 카드에 북마크 표식을
   넣지 않는 것과 같은 이유로, 여기 목록에 있다는 것 자체가 「담았다」는 표시다
   (`docs/plan.md` B-4).

   제목은 레일의 활성 탭이 말하므로 `SectionLabel`을 쓰지 않는다 — 같은 말이 두 번이다. */
function BookmarkPage() {
  return (
    <section>
      <p className="text-sm text-muted-foreground">
        나중에 보려고 담아 둔 클립이에요. 담은 순서로 쌓여요.
      </p>
      <div className="mt-6">
        <BookmarkedList />
      </div>
    </section>
  );
}

export default BookmarkPage;
