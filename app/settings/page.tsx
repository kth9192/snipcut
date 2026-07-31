"use client";

import Link from "next/link";
import useSession from "@/hooks/useSession";
import ProfileForm from "@/features/auth/components/profileForm";
import { Button } from "@/components/ui/button";

function SettingsPage() {
  const { session, isLoading, refetch } = useSession();

  return (
    <main className="w-full max-w-lg mx-auto px-4 py-16">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">설정</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          프로필 정보를 관리하세요.
        </p>
      </header>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">불러오는 중…</p>
      ) : session.isLoggedIn ? (
        <section className="rounded-xl border border-border p-6">
          <ProfileForm
            name={session.username}
            description={session.description}
            onSaved={() => refetch()}
          />
        </section>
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
