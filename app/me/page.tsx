/* Hallmark · genre: editorial · macrostructure: Long Document (adjusted)
 * theme: project tokens (light · warm-red accent · Pretendard single-face)
 * enrichment: none · nav/footer: owned by app/layout.tsx
 */
"use client";

import { ArrowUpRight, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";

import CuratorAvatar from "@/components/curator-avatar";
import EmptyState from "@/components/empty-state";
import GoogleButton from "@/components/googleButton";
import { Button } from "@/components/ui/button";
import ProfileForm from "@/features/auth/components/profileForm";
import BookmarkedList from "@/features/video/components/bookmarked-list";
import ClipList from "@/features/video/components/clipList";
import { useVideoControl } from "@/features/video/hooks/use-video-control";
import { Video } from "@/features/video/types/video";
import useSession from "@/hooks/useSession";
import AccountExit from "@/features/auth/components/accountExit";
import LikedList from "@/features/video/components/liked-list";

// 홈의 「저장 목록」과 같은 값 — 섹션 라벨은 앱 전체가 하나를 쓴다(`app/page.tsx`).
const SECTION_LABEL =
  "font-heading text-xs font-semibold uppercase tracking-widest text-muted-foreground";

function MyPage() {
  const { session, isLoading, refetch, loginWithGoogle, withdraw } =
    useSession();
  const { loadClip } = useVideoControl();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // 나가기 다이얼로그의 「연결하러 가기」가 가리킬 실물. 승격은 여기서만
  // 시작되고 다이얼로그는 포커스만 넘긴다(`accountExit.tsx`).
  const promoteRef = useRef<HTMLButtonElement>(null);

  // /me엔 플레이어가 없다 — 구간을 싣고 홈(워크스페이스)으로 보낸다.
  const handleEdit = (video: Video) => {
    loadClip(video);
    router.push("/");
  };

  const handleAdvancement = () => {
    startTransition(async () => {
      await loginWithGoogle();
    });
  };

  const handleWithdraw = () => {
    startTransition(async () => {
      await withdraw();
      // 탈퇴는 종착 동작 — 지운 계정의 페이지를 히스토리에 남기지 않는다.
      router.replace("/");
    });
  };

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
        <>
          {/* 머리 — 지금의 나. /curator/[id]가 여기서 공개분만 추려간다. */}
          <div className="mt-8 flex items-start gap-4">
            <CuratorAvatar
              name={session.username}
              seed={session.userId}
              className="size-16 text-xl"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-bold">{session.username}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {session.description || "소개가 아직 없어요"}
              </p>
              <Link
                href={`/curator/${session.userId}`}
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                내 공개 프로필 보기
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>

          <div className="mt-14 space-y-14">
            {/* 프로필 */}
            <section className="border-t border-border pt-8">
              <h2 className={SECTION_LABEL}>프로필</h2>
              <div className="mt-6">
                <ProfileForm
                  name={session.username}
                  description={session.description}
                  onSaved={() => refetch()}
                />
              </div>
            </section>

            {/* 내 클립 */}
            <section className="border-t border-border pt-8">
              <h2 className={SECTION_LABEL}>내 클립</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                비공개 클립까지 전부 보여요. 편집은 홈에서 이어집니다.
              </p>
              <div className="mt-6">
                <ClipList onSelect={handleEdit} />
              </div>
            </section>

            <section className="border-t border-border pt-8">
              <h2 className={SECTION_LABEL}>좋아한 클립</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                내가 좋아요를 누른 클립이에요
              </p>
              <div className="mt-6">
                <LikedList />
              </div>
            </section>

            {/* 저장한 클립 — 남이 만든 것도 담기므로 「내 클립」과 다른 섹션이다.
                카드에 북마크 표식을 넣지 않는 것과 같은 이유로, 여기 목록에 있다는
                것 자체가 「저장했다」는 표시다(`docs/plan.md` B-4). */}
            <section className="border-t border-border pt-8">
              <h2 className={SECTION_LABEL}>저장한 클립</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                나중에 보려고 저장해 둔 클립이에요. 담은 순서로 쌓여요.
              </p>
              <div className="mt-6">
                <BookmarkedList />
              </div>
            </section>

            {/* 계정 — 파괴적 액션이 있으므로 맨 뒤.
                `id`는 GNB의 익명 전용 「계정」 링크(`/me#account`)가 착지할 자리다. */}
            <section id="account" className="border-t border-border pt-8">
              <h2 className={SECTION_LABEL}>계정</h2>

              <div className="mt-6">
                {session.isAnonymous ? (
                  <div className="flex flex-col items-start gap-3">
                    <p className="text-sm font-medium">구글 계정 연결</p>
                    <p className="text-sm text-muted-foreground">
                      지금 저장한 클립은 이 브라우저에만 묶여 있어요. 구글
                      계정을 연결하면 다른 기기에서도, 브라우저 기록을 지운
                      뒤에도 그대로 이어볼 수 있습니다.
                    </p>
                    {/* 문구는 가이드 허용값만 쓴다 — "연결하기" 같은 임의 문구는 위반이라
                        맥락은 위 제목·설명이 전달한다(`googleButton.tsx`). */}
                    <GoogleButton
                      ref={promoteRef}
                      label="Google 계정으로 계속하기"
                      onClick={handleAdvancement}
                      disabled={isPending}
                    />
                    <p className="text-xs text-muted-foreground">
                      저장한 클립은 그대로 유지됩니다. 닉네임은 새로 지정될 수
                      있으며, 위에서 바로 바꿀 수 있어요.
                    </p>
                  </div>
                ) : (
                  // 익명 계정의 email은 `temp@<랜덤>.com`(자동 생성 식별자)이라
                  // 이 분기 밖에서 노출하면 안 된다. `lib/auth.ts` 참조.
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="text-sm font-medium">구글 계정 연결됨</p>
                    <p className="min-w-0 truncate text-sm text-muted-foreground">
                      {session.email}
                    </p>
                  </div>
                )}
              </div>

              <AccountExit
                onConfirm={handleWithdraw}
                disabled={isPending}
                isAnonymous={session.isAnonymous}
                promoteRef={promoteRef}
              />
            </section>
          </div>
        </>
      )}
    </main>
  );
}

export default MyPage;
