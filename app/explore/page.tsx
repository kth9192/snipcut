/* design.md 준수 · 패밀리: 발견 */
import ExploreFilter from "@/app/explore/explore-filter";
import ExploreList from "@/features/video/components/grid/explore-list";
import { ExploreQuerySchema } from "@/features/video/types/video";

async function ExplorePage({ searchParams }: PageProps<"/explore">) {
  const parsed = ExploreQuerySchema.safeParse(await searchParams);
  const query = parsed.success ? parsed.data : {};

  return (
    <main className="w-full flex-1 max-w-7xl mx-auto px-4 py-16">
      <header className="mb-10">
        <h1 className="text-2xl font-bold tracking-tight">둘러보기</h1>
        <p className="mt-2 text-muted-foreground">
          다른 사람들이 잘라낸 순간들을 둘러보세요.
        </p>
      </header>
      <section className="w-full">
        <ExploreFilter query={query} />
        <ExploreList query={query} />
      </section>
    </main>
  );
}

export default ExplorePage;
