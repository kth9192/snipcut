/* design.md 준수 · 패밀리: 도구·관리 */
import BookmarkedList from "@/features/video/components/grid/bookmarked-list";

function BookmarkPage() {
  return (
    <section>
      {/* 레일이 없어졌으므로 제목은 페이지가 말한다(`plan.md` ④). */}
      <h1 className="text-2xl font-bold tracking-tight">북마크</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        나중에 보려고 담아 둔 클립이에요. 담은 순서로 쌓여요.
      </p>
      <div className="mt-6">
        <BookmarkedList />
      </div>
    </section>
  );
}

export default BookmarkPage;
