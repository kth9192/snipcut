"use client";

import CuratorAvatar from "@/components/curatorAvatar";
import GoogleButton from "@/components/googleButton";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";
import useSession from "@/hooks/useSession";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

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
      <nav className="flex justify-between items-center w-full h-20 px-4 lg:px-8">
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
        </div>

        {session.isLoggedIn ? (
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/me">
                <CuratorAvatar name={session.username} seed={session.userId} />
                {session.username}
              </Link>
            </Button>
            {!session.isAnonymous && (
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
              disabled={isPending || isLoading}
              className="h-10 rounded-full"
            >
              회원가입 없이 자동 로그인
            </Button>
            <GoogleButton
              onClick={handleLoginWithGoogle}
              disabled={isPending || isLoading}
            />
          </div>
        )}
      </nav>
    </header>
  );
}

export default Gnb;
