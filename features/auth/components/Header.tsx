"use client";

import { useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import useSession from "@/hooks/useSession";
import { Button } from "@/components/ui/button";

function Header() {
  const [isPending, startTransition] = useTransition();
  const { session, isLoading, login, logout } = useSession();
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

  return !pathname.includes("signin") ? (
    <header className="flex justify-between items-center w-full h-16 shadow bg-background px-4 lg:px-8 border-b border-border">
      <Button variant={"ghost"} className="cursor-pointer" onClick={moveToHome}>
        <Image src={"/cut.png"} alt={"logo"} width={100} height={100} />
      </Button>

      {session.isLoggedIn ? (
        <Button variant="secondary" onClick={handleLogout} disabled={isPending}>
          내 정보 삭제하고 로그아웃
        </Button>
      ) : (
        <Button onClick={handleLogin} disabled={isPending || isLoading}>
          회원가입 없이 자동 로그인
        </Button>
      )}
    </header>
  ) : null;
}

export default Header;
