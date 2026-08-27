/* design.md 준수 · 패밀리: 도구·관리 */
"use client";

import EmptyState from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import useSession from "@/hooks/useSession";
import { cn } from "@/lib/utils";
import { UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

interface ProfileLayoutProps {
  children: React.ReactNode;
}

// `as const`가 필수다 — 없으면 `href`가 `string`으로 넓어져 `typedRoutes`의
// `RouteImpl`에 대입되지 않는다(TS2322). 리터럴이 보존되니 오타도 컴파일에서 잡힌다.
// 같은 값을 `<Link href>`와 활성 판정에 함께 쓰므로 틀릴 자리가 한 곳뿐이다.
const TABS = [
  { href: "/me", name: "프로필" },
  { href: "/me/clips", name: "내 클립" },
  { href: "/me/liked", name: "좋아한 클립" },
  { href: "/me/bookmarked", name: "북마크" },
] as const;

function ProfileLayout({ children }: ProfileLayoutProps) {
  const { session, isLoading } = useSession();
  const pathname = usePathname();

  return (
    <main className="w-full max-w-3xl flex-1 mx-auto px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">내 프로필</h1>

      {isLoading ? (
        <div className="flex justify-center py-24">
          <div className="size-9 animate-spin rounded-full border-4 border-secondary border-t-primary" />
        </div>
      ) : !session.isLoggedIn ? (
        <EmptyState
          icon={<UserRound className="size-10" />}
          title="로그인이 필요해요"
          description="내 프로필은 로그인한 뒤에 볼 수 있어요"
          action={
            <Button asChild>
              <Link href="/">홈으로</Link>
            </Button>
          }
        />
      ) : (
        <div>
          {/* 밑줄 레일 — 페이지가 이미 `border-t` 헤어라인으로 섹션을 가르므로
              탭도 같은 재료를 쓴다(얹은 위젯이 아니라 페이지의 일부로 읽히도록).
              ⚠️ 하위 페이지가 `border-t`로 시작하면 레일과 두 줄이 나란히 보인다.
              지금은 허브가 머리를 먼저 그리고 스포크 셋엔 테두리가 없어 안 겹친다. */}
          <nav
            aria-label="내 페이지 메뉴"
            className="mt-8 border-b border-border"
          >
            {/* 320px에서 네 라벨이 빠듯하다. 줄바꿈시키면 클릭 가능한 텍스트가
                두 줄이 되므로, 스트립 안에서만 가로로 흐르게 한다. */}
            <ul className="-mb-px flex items-center gap-6 overflow-x-auto">
              {TABS.map((tab) => {
                // `startsWith`를 쓰면 `/me`가 하위 전부에서 활성이 된다.
                const active = pathname === tab.href;

                return (
                  <li key={tab.href}>
                    <Link
                      href={tab.href}
                      // 활성 상태를 색으로만 알리면 보조기술엔 전달되지 않는다.
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block whitespace-nowrap border-b-2 border-transparent py-3 text-sm",
                        "text-muted-foreground transition-colors duration-150 ease-out",
                        "hover:text-foreground",
                        // 포커스 링은 즉시 떠야 한다 — 등장을 애니메이션하지 않는다.
                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        active &&
                          "border-primary font-semibold text-foreground",
                      )}
                    >
                      {tab.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-8">{children}</div>
        </div>
      )}
    </main>
  );
}

export default ProfileLayout;
