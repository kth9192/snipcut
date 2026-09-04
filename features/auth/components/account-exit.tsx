"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import AccountExitDialog from "./account-exit-dialog";

interface AccountExitProps {
  isAnonymous: boolean;
  onConfirm: () => void;
  disabled?: boolean;
  /** 바로 위 `GoogleButton`. 닫은 뒤 여기로 포커스를 옮긴다 — `account-exit-dialog.tsx`. */
  promoteRef?: React.RefObject<HTMLButtonElement | null>;
}

/**
 * `/me` 계정 섹션의 탈퇴/나가기 **블록**. **위험 신호는 색이 아니라 배치와 문구로
 * 준다.** 2026-08-27에 근거가 갈렸다 — 이제 `--primary`(0.55)와 `--destructive`(0.38)는
 * 명도로 구분된다. 그래도 색에 기대지 않는 건 **파괴적 동작에 복구 경로가 없기**
 * 때문이다(`research.md` 스타일 시스템). 이 블록이 `/me` 맨 끝인 것과 문구가
 * 결과를 명시하는 것이 실제 신호다.
 *
 * 확인 문구는 여기 없다 — `AccountExitDialog`가 정본이고, GNB의 「나가기」도 같은
 * 것을 쓴다. 이 컴포넌트가 더하는 건 **블록의 배치와 트리거**뿐이다.
 */
function AccountExit({
  isAnonymous,
  onConfirm,
  disabled,
  promoteRef,
}: AccountExitProps) {
  const [isExitOpen, setIsExitOpen] = useState(false);

  return (
    <div className="mt-8 border-t border-border pt-6">
      <p className="text-sm font-medium">
        {isAnonymous ? "나가기" : "데이터 삭제하고 탈퇴"}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {isAnonymous
          ? "익명 계정은 한번 나가면 다시 돌아올 수 없어요. 계정과 내 클립이 모두 영구 삭제됩니다."
          : "계정과 내 클립이 모두 영구 삭제됩니다. 되돌릴 수 없어요."}
      </p>
      <Button
        variant="outline"
        disabled={disabled}
        onClick={() => setIsExitOpen(true)}
        className="mt-4 border-destructive/40 text-destructive hover:bg-destructive/5 hover:text-destructive"
      >
        {isAnonymous ? "나가기" : "탈퇴"}
      </Button>
      <AccountExitDialog
        isAnonymous={isAnonymous}
        onConfirm={onConfirm}
        disabled={disabled}
        open={isExitOpen}
        onOpenChange={setIsExitOpen}
        // 승격 버튼이 이 화면 위에 있다 — 「가기」를 focus로 참으로 만든다.
        promoteRef={promoteRef}
      />
    </div>
  );
}

export default AccountExit;
