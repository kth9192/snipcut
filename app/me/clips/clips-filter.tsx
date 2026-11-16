"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  ClipListQuery,
  DEFAULT_CLIP_LIST_QUERY,
} from "@/features/video/types/video";
import { ChevronDown } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

/**
 * 정렬과 필터는 **따로 세운다**(합의 2026-09-09). 한 메뉴에 합치면 「무엇으로 정렬
 * 중인가」와 「무엇을 보고 있는가」가 한 라벨을 다투게 된다.
 *
 * 상태는 URL에 둔다 — `/explore`의 관례다. 편집기로 갔다 돌아와도 유지되고 링크로도
 * 남는다. 다만 그쪽은 서버 컴포넌트가 `searchParams`를 받는데, `/me/clips`는 세션과
 * 편집기 이동 때문에 클라이언트라 `useSearchParams`로 읽는다. 관례는 같고 배선만 다르다.
 */

// 축 넷 × 방향 둘. `sort:order`를 한 값으로 다루면 라디오 하나로 끝나고, 축과 방향이
// 따로 놀아 「이름순인데 최신순 방향」 같은 조합이 생기지 않는다.
const SORT_OPTIONS = [
  { value: "createAt:desc", label: "최신순" },
  { value: "createAt:asc", label: "오래된 순" },
  { value: "name:asc", label: "가나다순" },
  { value: "name:desc", label: "가나다 역순" },
  { value: "duration:asc", label: "짧은 순" },
  { value: "duration:desc", label: "긴 순" },
  { value: "likeCount:desc", label: "인기순" },
  { value: "likeCount:asc", label: "인기 낮은 순" },
] as const;

const VISIBILITY_OPTIONS = [
  { value: "all", label: "전체" },
  { value: "public", label: "공개" },
  { value: "private", label: "비공개" },
] as const;

interface ClipsFilterProps {
  query: ClipListQuery;
}

function ClipsFilter({ query }: ClipsFilterProps) {
  const router = useRouter();
  const params = useSearchParams();

  const sortValue = `${query.sort}:${query.order}`;
  // 「전체」는 파라미터 없음으로 표현한다 — 서버·스키마와 같은 규약이다.
  const visibilityValue =
    query.isPublic === undefined ? "all" : query.isPublic ? "public" : "private";

  const sortLabel =
    SORT_OPTIONS.find((o) => o.value === sortValue)?.label ?? "정렬";
  const visibilityLabel =
    VISIBILITY_OPTIONS.find((o) => o.value === visibilityValue)?.label ?? "전체";

  // 기본값과 같은 파라미터는 지운다 — 안 그러면 한 번만 눌러도 주소가 기본 상태까지
  // 다 적힌 모양이 된다.
  const push = (next: Record<string, string | null>) => {
    const sp = new URLSearchParams(params);

    // 조건이 바뀌면 **항상 1페이지로 돌아간다.** 결과 집합이 달라져서 「3페이지」가
    // 가리킬 대상이 없어지기 때문이다 — 안 지우면 비공개 12개짜리 목록의 3페이지처럼
    // 빈 화면이 뜬다. 지우면 스키마 기본값 1로 떨어진다.
    sp.delete("page");

    for (const [key, value] of Object.entries(next)) {
      if (value === null) sp.delete(key);
      else sp.set(key, value);
    }

    const qs = sp.toString();
    router.replace(qs ? `/me/clips?${qs}` : "/me/clips", { scroll: false });
  };

  const changeSort = (value: string) => {
    const [sort, order] = value.split(":");

    push({
      sort: sort === DEFAULT_CLIP_LIST_QUERY.sort ? null : sort,
      order: order === DEFAULT_CLIP_LIST_QUERY.order ? null : order,
    });
  };

  const changeVisibility = (value: string) => {
    push({ isPublic: value === "all" ? null : String(value === "public") });
  };

  const submitTitle = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = String(
      new FormData(e.currentTarget).get("title") ?? "",
    ).trim();
    push({ title: value || null });
  };

  return (
    <div className="flex flex-wrap gap-2">
      <DropdownMenu>
        {/* `asChild`가 없으면 Trigger가 자기 `<button>`을 그려 버튼 안에 버튼이 된다
          — `gnb.tsx`가 같은 이유로 붙여둔 것이다. */}
        <DropdownMenuTrigger asChild>
          <Button variant="outline" aria-label={`정렬: ${sortLabel}`}>
            {sortLabel}
            <ChevronDown className="size-4 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuRadioGroup value={sortValue} onValueChange={changeSort}>
            {SORT_OPTIONS.map((option) => (
              <DropdownMenuRadioItem key={option.value} value={option.value}>
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" aria-label={`공개 여부: ${visibilityLabel}`}>
            {visibilityLabel}
            <ChevronDown className="size-4 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuRadioGroup
            value={visibilityValue}
            onValueChange={changeVisibility}
          >
            {VISIBILITY_OPTIONS.map((option) => (
              <DropdownMenuRadioItem key={option.value} value={option.value}>
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <form onSubmit={submitTitle} role="search">
        <Input
          key={query.title ?? ""}
          name="title"
          defaultValue={query.title ?? ""}
          placeholder="클립 제목으로 검색"
          aria-label="클립 제목으로 검색"
          className="max-w-xs"
        />
      </form>
    </div>
  );
}

export default ClipsFilter;
