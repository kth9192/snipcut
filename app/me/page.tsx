/* design.md 준수 · 패밀리: 도구·관리 */
"use client";

import { useRouter } from "next/navigation";

import CuratorAvatar from "@/components/curator-avatar";
import GoogleButton from "@/components/googleButton";
import SectionLabel from "@/components/section-label";
import AccountExit from "@/features/auth/components/account-exit";
import ProfileForm from "@/features/auth/components/profile-form";
import useSession from "@/hooks/useSession";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef, useTransition } from "react";

// 스포크로 내려가는 링크 — 머리의 「내 공개 프로필 보기」와 같은 강조 링크 어휘를
// 쓰되 아이콘만 다르다. ↗는 「이 영역 밖으로 나간다」(공개 프로필), →는 「같은
// 영역 안에서 더 들어간다」(스포크). 셋이 나란히 서므로 값은 한 곳에 둔다.
const SPOKE_LINK =
  "mt-6 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline";

function MyPage() {
  const { session, refetch, withdraw, loginWithGoogle } = useSession();
  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  // 나가기 다이얼로그의 「연결하러 가기」가 가리킬 실물. 승격은 여기서만
  // 시작되고 다이얼로그는 포커스만 넘긴다(`account-exit-dialog.tsx`).
  const promoteRef = useRef<HTMLButtonElement>(null);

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
    <>
      {/* 레일이 없어졌으므로 제목은 페이지가 말한다(`plan.md` ④). 머리 `flex`
          바깥에 둔다 — 안에 넣으면 아바타와 나란히 서서 제목이 아니라 라벨로 읽힌다.
          ⚠️ 「프로필 설정」이 아니라 상위어인 이유: 이 페이지는 설정만이 아니라
          **스포크 셋으로 내려가는 자리**이기도 하다(아래 카드). 드롭다운의
          「프로필 설정」 항목이 여기로 오는 건 그게 이 페이지의 주 용도라서고,
          제목까지 그 이름이면 아래 카드 셋과 말이 안 맞는다. */}
      <h1 className="text-2xl font-semibold tracking-tight">내 프로필</h1>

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
          <SectionLabel>프로필</SectionLabel>
          <div className="mt-6">
            <ProfileForm
              name={session.username}
              description={session.description}
              onSaved={() => refetch()}
            />
          </div>
        </section>

        {/* 스포크 셋 — 드롭다운과 **일부러** 겹친다. 둘은 목적이 다르다:
            드롭다운은 어디서든 **한 걸음**이고, 여기는 「내 것을 훑다가 들어가는」
            **두 걸음**이다. URL의 `/me/*` 2단 구조가 참이 되는 것도 이 통로 덕이다.
            ⚠️ 2026-09-04에 「드롭다운이 생겼으니 중복」이라며 한 번 걷어냈다가
            되살렸다 — `done.md`가 이미 **「허브와 네비는 배타적이 아니다. 배타로
            늘어놓은 선택지가 답을 지웠다」**고 적어둔 자리다. */}
        <section className="border-t border-border pt-8">
          <SectionLabel>내 클립</SectionLabel>
          <p className="mt-2 text-sm text-muted-foreground">
            비공개 클립까지 전부 보여요. 편집은 홈에서 이어집니다.
          </p>
          <Link href="/me/clips" className={SPOKE_LINK}>
            내 클립 보기
            <ArrowRight className="size-4" />
          </Link>
        </section>

        <section className="border-t border-border pt-8">
          <SectionLabel>좋아한 클립</SectionLabel>
          <p className="mt-2 text-sm text-muted-foreground">
            내가 좋아요를 누른 클립이에요
          </p>
          <Link href="/me/liked" className={SPOKE_LINK}>
            좋아한 클립 보기
            <ArrowRight className="size-4" />
          </Link>
        </section>

        <section className="border-t border-border pt-8">
          <SectionLabel>북마크</SectionLabel>
          <p className="mt-2 text-sm text-muted-foreground">
            나중에 보려고 담아 둔 클립이에요. 담은 순서로 쌓여요.
          </p>
          <Link href="/me/bookmarked" className={SPOKE_LINK}>
            북마크 보기
            <ArrowRight className="size-4" />
          </Link>
        </section>

        {/* 계정 — 파괴적 액션이 있으므로 맨 뒤.
                `id`는 GNB의 익명 전용 「구글 계정 연결」 링크(`/me#account`)가 착지할 자리다. */}
        <section id="account" className="border-t border-border pt-8">
          <SectionLabel>계정</SectionLabel>

          <div className="mt-6">
            {session.isAnonymous ? (
              <div className="flex flex-col items-start gap-3">
                <p className="text-sm font-medium">구글 계정 연결</p>
                <p className="text-sm text-muted-foreground">
                  지금까지 만든 클립은 이 브라우저에만 묶여 있어요. 구글 계정을
                  연결하면 다른 기기에서도, 브라우저 기록을 지운 뒤에도 그대로
                  이어볼 수 있습니다.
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
                  내 클립과 좋아요·북마크가 그대로 유지됩니다. 닉네임은 새로
                  지정될 수 있으며, 위에서 바로 바꿀 수 있어요.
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
  );
}

export default MyPage;
