import BookmarkedList from "@/features/video/components/grid/bookmarked-list";
import SavedListFilter from "@/features/video/components/grid/saved-list-filter";
import { SavedListQuerySchema } from "@/features/video/types/video";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "북마크" };

async function BookmarkPage({ searchParams }: PageProps<"/me/bookmarked">) {
  const query = SavedListQuerySchema.parse(await searchParams);

  return (
    <section>
      {/* 레일이 없어졌으므로 제목은 페이지가 말한다. */}
      <h1 className="text-2xl font-bold tracking-tight">북마크</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        나중에 보려고 담아 둔 클립이에요.
      </p>
      <div className="mt-6">
        <SavedListFilter query={query} />
        <div className="mt-6">
          <BookmarkedList query={query} />
        </div>
      </div>
    </section>
  );
}

export default BookmarkPage;
