"use client";

import CuratorAvatar from "@/components/curator-avatar";
import GoogleButton from "@/components/googleButton";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";
import useSession from "@/hooks/useSession";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import CustomSpinner from "./spinner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import AccountExitDialog from "@/features/auth/components/account-exit-dialog";
import GnbMenu from "./gnb-menu";

function Gnb() {
  const [isPending, startTransition] = useTransition();
  const [isExitOpen, setIsExitOpen] = useState<boolean>(false);
  const {
    session,
    isLoading,
    loginAnonymous,
    loginWithGoogle,
    logout,
    withdraw,
  } = useSession();
  const router = useRouter();

  /** 이 닫힘이 링크 이동 때문인가 — `onCloseAutoFocus`가 읽는다(`gnb-menu.tsx`와 같은 형태). */
  const isNavigatingRef = useRef(false);
  const markNavigating = () => {
    isNavigatingRef.current = true;
  };

  const moveToHome = () => {
    router.push("/");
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

  const handleWithdraw = () => {
    startTransition(async () => {
      await withdraw();
      // 탈퇴는 종착 동작 — 지운 계정의 페이지를 히스토리에 남기지 않는다.
      router.replace("/");
    });
  };

  const handleLogout = () => {
    startTransition(async () => {
      await logout();
    });
  };

  return (
    <>
      <header className="bg-background border-b border-border">
        <nav className="flex justify-between items-center w-full h-(--gnb-h) px-4 lg:px-8">
          {/* 좌측은 세션을 안 본다 — 「내 클립」·「북마크」가 드롭다운으로 내려가며
            로그인 조건을 타는 항목이 0개가 됐다(`plan.md` ⑤⑥). 덕분에 「GNB 세션
            깜빡임」(2026-08-25 종료)의 분기가 좌측엔 필요 없다. */}
          <div className="flex items-center gap-1">
            <Button
              variant={"ghost"}
              className="h-auto cursor-pointer px-2 py-1"
              onClick={moveToHome}
            >
              <Wordmark size="sm" />
            </Button>
            <Button variant="ghost" className="hidden md:inline-flex" asChild>
              <Link href="/explore">둘러보기</Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="hidden md:flex items-center gap-2">
              <div className="text-primary/50">
                <CustomSpinner />
              </div>
            </div>
          ) : session.isLoggedIn ? (
            <div className="hidden md:flex items-center gap-2">
              <DropdownMenu>
                {/* `asChild`가 없으면 Trigger가 자기 `<button>`을 그려서 버튼 안에
                  버튼이 된다(`@radix-ui/react-dropdown-menu`가 `type: "button"`을
                  넣는다). 아래 `Button` 하나만 남겨야 한다. */}
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost">
                    <CuratorAvatar
                      name={session.username}
                      seed={session.userId}
                    />
                    {session.username}
                    <ChevronDown className="size-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                {/* 트리거가 화면 오른끝이라 기본값 `align="start"`면 메뉴가 밖으로
                  나간다. 충돌 회피가 밀어주긴 하지만 그건 우연히 맞는 것이다.

                  ⚠️ **링크로 닫힐 땐 포커스 복원을 막는다**(실측 2026-09-08). Radix는
                  닫을 때 포커스를 트리거로 되돌리는데 그 트리거가 GNB, 즉 **페이지 맨
                  위**다. `focus()`가 대상을 화면에 넣으려 스크롤하므로 아래 「구글 계정
                  연결」이 가는 `/me#account`의 **해시 착지가 취소된다.** 09-07에 「1회
                  미착지, 재현 불가」로 적었던 게 이 경로다. Escape·바깥 클릭은 기본
                  복원을 그대로 둔다 — `gnb-menu.tsx`와 같은 형태다. */}
                <DropdownMenuContent
                  align="end"
                  onCloseAutoFocus={(event) => {
                    if (!isNavigatingRef.current) return;
                    isNavigatingRef.current = false;
                    event.preventDefault();
                  }}
                >
                  <DropdownMenuItem asChild>
                    <Link href="/me/clips" onClick={markNavigating}>
                      내 클립
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/me/liked" onClick={markNavigating}>
                      좋아한 클립
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/me/bookmarked" onClick={markNavigating}>
                      북마크
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/me" onClick={markNavigating}>
                      내 프로필
                    </Link>
                  </DropdownMenuItem>
                  {/* 익명에겐 여기가 **승격 통로**다 — 구글 연결 블록이 `/me#account`에
                    있다. 이탈이 아니라 「계속 쓰는 법」을 두는 자리라 아래 「나가기」와
                    역할이 반대고, 그래서 나란히 서도 안 겹친다. */}
                  {session.isAnonymous && (
                    <DropdownMenuItem asChild>
                      <Link href="/me#account" onClick={markNavigating}>
                        구글 계정 연결
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {/* 항목이 곧 동작이므로 안에 `Button`을 넣지 않는다 — 넣으면
                    `onClick`이 안쪽에 걸려 Enter로는 실행되지 않고 메뉴만 닫힌다.

                    이탈 수단은 계정 유형마다 하나뿐이다: 구글은 로그아웃(가역),
                    익명은 나가기(=삭제. 되돌릴 게 없어 로그아웃이 성립하지 않는다
                    — `research.md`).
                    ⚠️ **파괴적인데 GNB에 두는 근거는 「two-step」이다**(2026-09-04).
                    B-0이 기각한 건 「상시 노출 + 한 클릭」이었고, 여기는 메뉴를 열고
                    항목을 고른 뒤 **확인 다이얼로그를 한 번 더** 통과해야 발동한다.
                    발동에 두 단계가 있으면 오조작 거리는 거리가 아니라 단계가 낸다.
                    라벨이 「나가기」인 것도 이제 참이다 — 옛 판은 이동만 해서
                    「계정」이라야 했다. */}
                  {session.isAnonymous ? (
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => setIsExitOpen(true)}
                      disabled={isPending}
                    >
                      나가기
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={handleLogout}
                      disabled={isPending}
                    >
                      로그아웃
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              {/* 익명 진입이 primary — 가입을 강제하지 않는다는 결정이 위계로 드러나야 한다.
                구글 버튼은 브랜드 규격이라 우리 variant 체계 밖이다(`googleButton.tsx`). */}
              <Button
                onClick={handleLoginAnonymous}
                disabled={isPending}
                className="h-10 rounded-full"
              >
                회원가입 없이 자동 로그인
              </Button>
              <GoogleButton
                onClick={handleLoginWithGoogle}
                disabled={isPending}
              />
            </div>
          )}
          {/* 전환 폭은 `md`(768px)다 — `sm`(640)에선 **여유가 0px**이었다(실측
            2026-09-08: 좌측 236 + 우측 372 + 패딩 32 = 640, 딱 맞음). 폰트 로딩·OS
            폰트·사용자 확대 몇 %에 바로 가로 스크롤이 생기는 폭이라 한 칸 올렸다.
            640~767px에서도 시트를 쓰는 게 대가인데, 시트는 320·375px에서 이미
            검증됐으므로 아슬아슬한 데스크톱 레이아웃보다 안전하다. */}
          <div className="md:hidden">
            <GnbMenu />
          </div>
        </nav>
      </header>
      {/* 메뉴 **바깥**이다 — 안에 두면 메뉴가 닫힐 때 같이 언마운트된다.
          `promoteRef`를 안 넘기므로 「연결하러 가기」는 focus가 아니라
          `/me#account`로 **이동**한다(그 화면에 승격 버튼이 없다). */}
      <AccountExitDialog
        isAnonymous={session.isAnonymous}
        onConfirm={handleWithdraw}
        disabled={isPending}
        open={isExitOpen}
        onOpenChange={setIsExitOpen}
      />
    </>
  );
}

export default Gnb;
