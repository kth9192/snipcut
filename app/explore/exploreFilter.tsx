import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ExploreQuery } from "@/features/video/types/video";

interface ExploreFilterProps {
  query: ExploreQuery;
}

function ExploreFilter({ query }: ExploreFilterProps) {
  return (
    <form method="GET" action="/explore" className="mb-6 flex gap-2">
      <Input
        name="title"
        defaultValue={query.title ?? ""}
        placeholder="클립 제목으로 검색"
        className="max-w-xs"
      />
      <Button type="submit">검색</Button>
    </form>
  );
}

export default ExploreFilter;
