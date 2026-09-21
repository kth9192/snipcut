"use client";

import useSession from "@/hooks/use-session";
import { MY_CONTENT_LINKS, PROFILE_LINK, ACCOUNT_LINK } from "@/lib/gnb-navs";
import { LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import CuratorAvatar from "./curator-avatar";
import GoogleButton from "./google-button";
import CustomSpinner from "./spinner";
import { Button } from "./ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";

/** 메뉴 행 — 터치 타깃 44px(`research.md` 「조작 크기와 모션」). */
const MENU_ROW = "h-11 w-full justify-start";

function GnbMenu() {
  const [isPending, startTransition] = useTransition();
  const { session, isLoading, loginAnonymous, loginWithGoogle, logout } =
    useSession();

  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  /** 이 닫힘이 링크 이동 때문인가 — `onCloseAutoFocus`가 읽는다. */
  const isNavigatingRef = useRef(false);
  const closeForNav = () => {
    isNavigatingRef.current = true;
    setIsOpen(false);
  };

  const handleLoginAnonymous = () => {
    startTransition(async () => {
      await loginAnonymous();
      close();
    });
  };

  const handleLoginWithGoogle = () => {
    startTransition(async () => {
      await loginWithGoogle();
    });
  };

  const handleLogout = () => {
    startTransition(async () => {
      await logout();
      close();
    });
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-11"
          aria-label="메뉴 열기"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      {/* Radix는 `aria-describedby`를 **무조건** 건다 — `SheetDescription`을 안 쓰면
        없는 id를 가리킨다(실측 2026-09-07). 제목 「메뉴」가 이미 다 말하므로
        설명을 지어내지 않고 속성을 끈다. 타입·린트가 못 잡는 자리다(R23). */}
      {/* ⚠️ **링크로 닫힐 땐 포커스 복원을 막는다**(실측 2026-09-08). Radix는 닫을 때
        포커스를 트리거로 되돌리는데 그 트리거가 GNB, 즉 **페이지 맨 위**다. `focus()`가
        대상을 화면에 넣으려 스크롤하므로 `/me#account` 같은 **해시 착지가 취소된다**
        (`scrollY` 1246 → 0). 복원의 전제는 「닫고 원래 있던 곳으로 돌아온다」인데
        링크 이동은 그 전제가 깨지므로, 이동일 때만 끄는 게 규약과 안 어긋난다.
        Escape·바깥 클릭은 기본 동작(트리거 복원)을 그대로 둔다. */}
      <SheetContent
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          if (!isNavigatingRef.current) return;
          isNavigatingRef.current = false;
          event.preventDefault();
        }}
      >
        <SheetHeader>
          <SheetTitle>메뉴</SheetTitle>
        </SheetHeader>

        {/* 세션을 안 보므로 로딩 분기 **밖**이다 — 무관한 것까지 기다리게 하지 않는다. */}
        <Button variant="ghost" asChild className={MENU_ROW} onClick={closeForNav}>
          <Link href="/explore">둘러보기</Link>
        </Button>

        {isLoading ? (
          <div className="flex justify-center py-4 text-primary/50">
            <CustomSpinner />
          </div>
        ) : session.isLoggedIn ? (
          <>
            <nav className="border-t border-border pt-2">
              <ul className="flex flex-col">
                {MY_CONTENT_LINKS.map((link) => (
                  <li key={link.href}>
                    <Button variant={"ghost"} className={MENU_ROW} asChild>
                      <Link href={link.href} onClick={closeForNav}>
                        {link.label}
                      </Link>
                    </Button>
                  </li>
                ))}
              </ul>
            </nav>

            {/* 익명 전용. **라벨이 데스크톱과 다른 건 문이 담는 게 달라서다** —
              드롭다운엔 「나가기」가 따로 있어 이 문의 잔여 목적이 승격 하나지만,
              시트는 승격과 나가기를 **둘 다** 이 문으로 보낸다. 도착지인
              `/me#account` 섹션의 화면 라벨이 「계정」이라 이름을 그쪽에 맞춘다.
              ⚠️ 구글에겐 이 묶음이 통째로 비므로 `div`째 조건에 넣는다 — 안 그러면
              빈 `border-t`만 한 줄 남는다. */}
            {session.isAnonymous && (
              <div className="border-t border-border pt-2">
                <Button variant="ghost" asChild className={MENU_ROW}>
                  <Link href={ACCOUNT_LINK.href} onClick={closeForNav}>
                    계정
                  </Link>
                </Button>
              </div>
            )}
          </>
        ) : (
          /* `mt-auto`로 바닥에 붙인다 — 주 CTA가 엄지 닿는 곳에 오고, 위쪽
            「둘러보기」와 한 묶음처럼 읽히던 게 갈린다. 계획서 표의 순서(탐색 다음
            계정)는 그대로고 위치만 바뀐다. */
          <div className="mt-auto py-2 flex flex-col gap-2 border-t border-border px-4 pt-4">
            {/* 익명 진입이 primary — 가입을 강제하지 않는다는 결정이 위계로 드러나야
              한다(`gnb.tsx` 우측과 같은 규칙). */}
            <Button
              onClick={handleLoginAnonymous}
              disabled={isPending}
              className="h-10 rounded-full"
            >
              회원가입 없이 자동 로그인
            </Button>
            {/* 브랜드 규격이라 우리 variant 밖이다. 가이드가 폭은 강제하지 않으므로
              `w-full`은 규격 안이지만, `justify-center`가 없으면 로고+텍스트가
              왼쪽에 몰린다. */}
            <GoogleButton
              onClick={handleLoginWithGoogle}
              disabled={isPending}
              className="w-full justify-center"
            />
          </div>
        )}

        {/* 바닥 줄 — 「지금 누구인지」와 「나가는 문」을 한 행에 둔다.
          아바타·닉네임이 곧 `/me`로 가는 링크라 「내 프로필」 텍스트 항목이 없다.

          익명에겐 이탈 수단을 두지 않는다 — 「계정」으로 `/me#account`에 보내 거기
          확인 다이얼로그를 거치게 한다. 그래서 이 시트는 `AccountExitDialog`를
          안 들이고 다이얼로그는 `gnb.tsx`에 한 벌로 남는다. 로그아웃은 가역이라
          확인이 없고, **`/me`에 로그아웃이 없으므로** 여기서 빼면 구글 사용자의
          로그아웃 경로가 0이 된다. */}
        {!isLoading && session.isLoggedIn && (
          <SheetFooter>
            <div className="flex items-center justify-between gap-2">
              <Link
                href={PROFILE_LINK.href}
                onClick={closeForNav}
                aria-label={`${PROFILE_LINK.label} — ${session.username}`}
                className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 hover:bg-muted"
              >
                <CuratorAvatar name={session.username} seed={session.userId} />
                <span className="truncate">{session.username}</span>
              </Link>

              {!session.isAnonymous && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-11"
                  aria-label="로그아웃"
                  onClick={handleLogout}
                  disabled={isPending}
                >
                  <LogOut className="size-5" />
                </Button>
              )}
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default GnbMenu;
