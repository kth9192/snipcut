import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ExploreQuery } from "@/features/video/types/video";

interface ClipListFilterProps {
  query: Partial<ExploreQuery>;
}

function ClipListFilter({ query }: ClipListFilterProps) {
  return (
    <form method="GET" className="mb-6 flex gap-2">
      <Select name="sort" defaultValue={query.sort ?? "latest"}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="latest">최신순</SelectItem>
          <SelectItem value="oldest">오래된 순</SelectItem>
          <SelectItem value="popular">인기 순</SelectItem>
        </SelectContent>
      </Select>
      <Input
        name="title"
        defaultValue={query.title ?? ""}
        placeholder="클립 제목으로 검색"
        aria-label="클립 제목으로 검색"
        className="max-w-xs"
      />
      <Button type="submit">검색</Button>
    </form>
  );
}

export default ClipListFilter;
