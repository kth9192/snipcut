"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/wordmark";
import CuratorAvatar from "@/components/curatorAvatar";
import GoogleButton from "@/components/googleButton";
import useSession from "@/hooks/useSession";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

function Gnb() {
  const [isPending, startTransition] = useTransition();
  const {
    session,
    isLoading,
    loginAnonymous,
    loginWithGoogle,
    logout,
    withdraw,
  } = useSession();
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

  const handleWithdraw = () => {
    startTransition(async () => {
      await withdraw();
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
              <Link href="/settings">
                <CuratorAvatar name={session.username} seed={session.userId} />
                {session.username}
              </Link>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" disabled={isPending}>
                  데이터 삭제하고 탈퇴
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>정말 탈퇴하시겠어요?</AlertDialogTitle>
                  <AlertDialogDescription>
                    내 계정과 저장한 모든 클립이 영구적으로 삭제됩니다. 이
                    작업은 되돌릴 수 없어요.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={isPending}>
                    취소
                  </AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    onClick={handleWithdraw}
                    disabled={isPending}
                  >
                    삭제하고 탈퇴
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button
              variant="secondary"
              onClick={handleLogout}
              disabled={isPending}
            >
              로그아웃
            </Button>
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
