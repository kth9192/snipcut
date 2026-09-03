"use client";

import CuratorAvatar from "@/components/curator-avatar";
import GoogleButton from "@/components/googleButton";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";
import useSession from "@/hooks/useSession";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import CustomSpinner from "./spinner";

function Gnb() {
  const [isPending, startTransition] = useTransition();
  const { session, isLoading, loginAnonymous, loginWithGoogle, logout } =
    useSession();
  const { push } = useRouter();

  const moveToHome = () => {
    push("/");
  };

  const handleLoginAnonymous = () => {
    startTransition(async () => {
      await loginAnonymous();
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
    });
  };

  return (
    <header className="bg-background border-b border-border">
      <nav className="flex justify-between items-center w-full h-(--gnb-h) px-4 lg:px-8">
        <div className="flex items-center gap-1">
          <Button
            variant={"ghost"}
            className="h-auto cursor-pointer px-2 py-1"
            onClick={moveToHome}
          >
            <Wordmark size="sm" />
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/explore">둘러보기</Link>
          </Button>
          <Button variant={"ghost"} asChild>
            <Link href={"/me/bookmarked"}>보관함</Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center gap-2">
            <div className="text-primary/50">
              <CustomSpinner />
            </div>
          </div>
        ) : session.isLoggedIn ? (
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/me">
                <CuratorAvatar name={session.username} seed={session.userId} />
                {session.username}
              </Link>
            </Button>
            {/* 익명에겐 로그아웃이 없다(가역적이지 않아서 — `research.md`). 대신 이탈
                수단이 있는 자리로 **보내기만** 한다. 이동은 파괴가 아니라 GNB에 둬도
                오조작 거리 원칙과 충돌하지 않는다.
                ⚠️ 라벨을 「나가기」로 쓰지 말 것 — 눌러도 이동만 하므로 하지 않는 일을
                약속하게 된다. 도착지 섹션 제목과 같은 「계정」이라야 예측이 맞는다. */}
            {session.isAnonymous ? (
              <Button variant="secondary" asChild>
                <Link href="/me#account">계정</Link>
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={handleLogout}
                disabled={isPending}
              >
                로그아웃
              </Button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {/* 익명 진입이 primary — 가입을 강제하지 않는다는 결정이 위계로 드러나야 한다.
                구글 버튼은 브랜드 규격이라 우리 variant 체계 밖이다(`googleButton.tsx`). */}
            <Button
              onClick={handleLoginAnonymous}
              disabled={isPending}
              className="h-10 rounded-full"
            >
              회원가입 없이 자동 로그인
            </Button>
            <GoogleButton
              onClick={handleLoginWithGoogle}
              disabled={isPending}
            />
          </div>
        )}
      </nav>
    </header>
  );
}

export default Gnb;
