'use client';

import React, { useTransition } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
import useSession from '@/features/auth/hooks/useSession';

function Header() {
  const [isPending, startTransition] = useTransition();
  const { session, isLoading, login, logout } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const moveToHome = () => {
    router.push('/');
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

  return !pathname.includes('signin') ? (
    <header className="flex justify-between items-center w-full h-[64px] shadow bg-white px-4 lg:px-8">
      <div className="cursor-pointer" onClick={moveToHome}>
        <Image src={'/cut.png'} alt={'logo'} width={100} height={100} />
      </div>

      {session.isLoggedIn ? (
        <button
          className="flex justify-center items-center w-fit h-[48px] px-3 rounded-lg text-gray-400 hover:text-white hover:bg-red-500"
          type="button"
          onClick={handleLogout}
          disabled={isPending}
        >
          내 정보 삭제하고 로그아웃
        </button>
      ) : (
        <button
          className="flex justify-center items-center w-fit h-[40px] px-3 text-white rounded-lg bg-[#9D56F7]"
          type="button"
          onClick={handleLogin}
          disabled={isPending || isLoading}
        >
          회원가입 없이 자동 로그인
        </button>
      )}
    </header>
  ) : null;
}

export default Header;
