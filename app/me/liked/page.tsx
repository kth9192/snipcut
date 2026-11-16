import LikedList from "@/features/video/components/grid/liked-list";
import SavedListFilter from "@/features/video/components/grid/saved-list-filter";
import { SavedListQuerySchema } from "@/features/video/types/video";
import React from "react";

async function MyLikedPage({ searchParams }: PageProps<"/me/liked">) {
  const query = SavedListQuerySchema.parse(await searchParams);
  return (
    <section>
      {/* 레일이 없어졌으므로 제목은 페이지가 말한다. */}
      <h1 className="text-2xl font-bold tracking-tight">좋아한 클립</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        내가 좋아요를 누른 클립이에요
      </p>
      <div className="mt-6">
        <SavedListFilter query={query} />
        <div className="mt-6">
          <LikedList query={query} />
        </div>
      </div>
    </section>
  );
}

export default MyLikedPage;
