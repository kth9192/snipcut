"use client";

import Link from "next/link";
import useSession from "@/hooks/useSession";
import ProfileForm from "@/features/auth/components/profileForm";
import { Button } from "@/components/ui/button";
import GoogleButton from "@/components/googleButton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTransition } from "react";

function SettingsPage() {
  const { session, isLoading, refetch, loginWithGoogle } = useSession();
  const [isPending, startTransition] = useTransition();

  const handleAdvancement = () => {
    startTransition(async () => {
      await loginWithGoogle();
    });
  };

  return (
    <main className="w-full max-w-lg mx-auto px-4 py-16">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">설정</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          프로필과 계정을 관리하세요.
        </p>
      </header>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">불러오는 중…</p>
      ) : session.isLoggedIn ? (
        <div className="space-y-6">
          {session.isAnonymous ? (
            <Card>
              <CardHeader>
                <CardTitle>구글 계정 연결</CardTitle>
                <CardDescription>
                  지금 저장한 클립은 이 브라우저에만 묶여 있어요. 구글 계정을
                  연결하면 다른 기기에서도, 브라우저 기록을 지운 뒤에도 그대로
                  이어볼 수 있습니다.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-start gap-3">
                {/* 문구는 가이드 허용값만 쓴다 — "연결하기" 같은 임의 문구는 위반이라
                    맥락은 위 제목·설명이 전달한다(`googleButton.tsx`). */}
                <GoogleButton
                  label="Google 계정으로 계속하기"
                  onClick={handleAdvancement}
                  disabled={isPending}
                />
                <p className="text-xs text-muted-foreground">
                  저장한 클립은 그대로 유지됩니다. 닉네임은 새로 지정될 수
                  있으며, 아래에서 바로 바꿀 수 있어요.
                </p>
              </CardContent>
            </Card>
          ) : (
            // 익명 계정의 email은 `temp@<랜덤>.com`(자동 생성 식별자)이라
            // 이 분기 밖에서 노출하면 안 된다. `lib/auth.ts` 참조.
            <Card>
              <CardHeader>
                <CardTitle>구글 계정 연결됨</CardTitle>
                <CardDescription>{session.email}</CardDescription>
              </CardHeader>
            </Card>
          )}

          <section className="rounded-xl border border-border p-6">
            <ProfileForm
              name={session.username}
              description={session.description}
              onSaved={() => refetch()}
            />
          </section>
        </div>
      ) : (
        <section className="flex flex-col items-start gap-3 rounded-xl border border-border p-6">
          <p className="text-sm text-muted-foreground">로그인이 필요해요.</p>
          <Button asChild>
            <Link href="/">홈으로</Link>
          </Button>
        </section>
      )}
    </main>
  );
}

export default SettingsPage;
