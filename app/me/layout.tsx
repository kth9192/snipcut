"use client";

import EmptyState from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import useSession from "@/hooks/useSession";
import { UserRound } from "lucide-react";
import Link from "next/link";
import React from "react";

interface ProfileLayoutProps {
  children: React.ReactNode;
}

function ProfileLayout({ children }: ProfileLayoutProps) {
  const { session, isLoading } = useSession();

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
        <div className="mt-8">{children}</div>
      )}
    </main>
  );
}

export default ProfileLayout;
