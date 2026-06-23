"use client";

import { useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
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

function Header() {
  const [isPending, startTransition] = useTransition();
  const { session, isLoading, login, logout, withdraw } = useSession();
  const pathname = usePathname();
  const { push } = useRouter();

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

  return !pathname.includes("signin") ? (
    <header className="flex justify-between items-center w-full h-16 shadow bg-background px-4 lg:px-8 border-b border-border">
      <Button variant={"ghost"} className="cursor-pointer" onClick={moveToHome}>
        <Image src={"/cut.png"} alt={"logo"} width={100} height={100} />
      </Button>

      {session.isLoggedIn ? (
        <div className="flex items-center gap-2">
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
                  내 계정과 저장한 모든 클립이 영구적으로 삭제됩니다. 이 작업은 되돌릴
                  수 없어요.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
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
          <Button variant="secondary" onClick={handleLogout} disabled={isPending}>
            로그아웃
          </Button>
        </div>
      ) : (
        <Button onClick={handleLogin} disabled={isPending || isLoading}>
          회원가입 없이 자동 로그인
        </Button>
      )}
    </header>
  ) : null;
}

export default Header;
