"use client";

import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";
import ClipCutter from "@/features/video/components/editor/clip-cutter";
import { useVideoControl } from "@/features/video/hooks/use-video-control";
import useSession from "@/hooks/use-session";
import { BRAND_DESCRIPTOR } from "@/lib/brand";
import { cn } from "cn";
import { useRef, useState } from "react";

export default function Home() {
  const { session, isLoading, loginAnonymous } = useSession();

  const searchInput = useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  const { setVideo } = useVideoControl();

  return (
    <main className="flex flex-1 flex-col items-center px-4 py-8 lg:py-24">
      <div className="flex w-full max-w-5xl flex-col items-center gap-10 lg:gap-14">
        {/* 히어로 */}
        <header className="flex flex-col items-center gap-3 text-center">
          <h1>
            <Wordmark size="md" />
          </h1>
          <p className="text-sm font-medium text-muted-foreground">
            {BRAND_DESCRIPTOR}
          </p>
        </header>
        {/* URL 입력 */}
        <div
          className={cn(
            "flex w-full max-w-2xl items-center gap-2 rounded-full border border-border bg-muted px-4 h-12",
            isFocused && "bg-background border-ring ring-3 ring-ring/50",
          )}
        >
          {/* 모바일 폰트가 16px 미만이면 iOS가 포커스에 자동 줌한다 — `ui/input`과 같은 짝을 쓴다. */}
          <input
            ref={searchInput}
            type="text"
            aria-label="주소를 입력해 보세요!"
            className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-base md:text-sm"
            placeholder="유튜브 주소를 붙여넣어 보세요"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.key === "Enter" && searchInput.current) {
                setVideo(searchInput.current.value);
              }
            }}
          />
          <Button
            size="sm"
            className="shrink-0 rounded-full"
            onClick={() =>
              searchInput.current && setVideo(searchInput.current.value)
            }
          >
            영상 가져오기
          </Button>
        </div>
        {/* 워크스페이스 — 작업 패널 하나다. 옆 칼럼(내 클립 · 시연 목록)이
        차례로 빠지면서 `lg:flex-row`가 의미를 잃었다(`done.md` 「홈 목록
        철거」·「시연 목록 철거」). 로그인 여부와 무관하게 한 칼럼이다. */}
        <div className="flex w-full flex-col items-center">
          <ClipCutter
            isLoggedIn={session.isLoggedIn}
            isLoading={isLoading}
            ensureSession={async () => {
              const result = await loginAnonymous();
              if (result.error) throw new Error("anonymous sign-in failed");
            }}
          />
        </div>
      </div>
    </main>
  );
}
