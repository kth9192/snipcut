"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/brandMark";
import CuratorAvatar from "@/components/curatorAvatar";
import useSession from "@/hooks/useSession";
import { Button } from "@/components/ui/button";
import { DEFAULT_ANON_NAME } from "@/features/auth/components/nicknameForm";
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
import Image from "next/image";

function Gnb() {
  const [isPending, startTransition] = useTransition();
  const { session, isLoading, login, logout, withdraw } = useSession();
  const { push } = useRouter();

  const hasNickname =
    !!session.username && session.username !== DEFAULT_ANON_NAME;

  const moveToHome = () => {
    push("/");
  };

  const handleLogin = () => {
    startTransition(async () => {
      await login();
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
            <BrandMark className="size-5" />
            <span className="font-heading text-xl font-bold tracking-tight">
              Snipcut
            </span>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/explore">둘러보기</Link>
          </Button>
        </div>

        {session.isLoggedIn ? (
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/settings">
                {session.image ? (
                  <Image
                    src={session.image}
                    width={"48"}
                    alt="user avatar "
                    className="aspect-square"
                  />
                ) : (
                  <CuratorAvatar
                    name={session.username}
                    seed={session.userId}
                  />
                )}
                {hasNickname ? session.username : "닉네임 미설정"}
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
          <Button
            onClick={handleLogin}
            disabled={isPending || isLoading}
            className="rounded-full"
          >
            회원가입 없이 자동 로그인
          </Button>
        )}
      </nav>
    </header>
  );
}

export default Gnb;
