'use client';

import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SavedListQuery } from "../../types/video";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";



const SORT_OPTIONS = [{ value: "latest", label: "최신순" },
{ value: "oldest", label: "오래된 순" }, { value: "name", label: "이름순" }] as const;



interface SavedListFilterProps {
    query: SavedListQuery;
}

function SavedListFilter({ query }: SavedListFilterProps) {

    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();

    const sortLabel = SORT_OPTIONS.find((o) => o.value === query.sort)?.label ?? "정렬";


    const push = (next: Record<string, string |
        null>) => {
        const sp = new URLSearchParams(params);

        for (const [key, value] of Object.entries(next)) {

            if (value === null) sp.delete(key);
            else sp.set(key, value)
        }

        const qs = sp.toString();

        router.replace((qs ? `${pathname}?${qs}` : pathname) as Route, { scroll: false });
    }
    const changeSort = (value: string) => {
        push({ sort: value === 'latest' ? null : value })
    }

    const submitTitle = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        const value = String(new FormData(e.currentTarget).get("title") ?? "").trim()
        push({ title: value || null });
    }


    return <div className="flex flex-wrap gap-2">
        <DropdownMenu>

            <DropdownMenuTrigger asChild>
                <Button variant={"outline"} aria-label={`정렬 : ${sortLabel}`}>
                    {sortLabel}
                    <ChevronDown className="size-4 text-muted-foreground" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
                <DropdownMenuRadioGroup value={query.sort} onValueChange={changeSort}>
                    {SORT_OPTIONS.map(option => <DropdownMenuRadioItem key={option.value} value={option.value}>
                        {option.label}
                    </DropdownMenuRadioItem>)}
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


}


export default SavedListFilter