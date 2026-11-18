import ClipListFilter from "@/features/video/components/grid/clip-list-filter";
import ExploreList from "@/features/video/components/grid/explore-list";
import { ExploreQuerySchema } from "@/features/video/types/video";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "둘러보기" };

async function ExplorePage({ searchParams }: PageProps<"/explore">) {
  const parsed = ExploreQuerySchema.parse(await searchParams);

  return (
    <main className="w-full flex-1 max-w-7xl mx-auto px-4 py-16">
      <header className="mb-10">
        <h1 className="text-2xl font-bold tracking-tight">둘러보기</h1>
        <p className="mt-2 text-muted-foreground">
          다른 사람들이 잘라낸 순간들을 둘러보세요.
        </p>
      </header>
      <section className="w-full">
        <ClipListFilter query={parsed} />
        <ExploreList query={parsed} />
      </section>
    </main>
  );
}

export default ExplorePage;
