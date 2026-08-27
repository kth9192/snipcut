"use client";

import { useRef } from "react";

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
import { Button } from "@/components/ui/button";

interface AccountExitProps {
  isAnonymous: boolean;
  onConfirm: () => void;
  disabled?: boolean;
  /**
   * 익명에게 보여줄 승격 버튼(`GoogleButton`). 다이얼로그는 **승격을 실행하지
   * 않고 가리키기만 한다** — 떠나려고 연 창에서 구글 리다이렉트가 시작되면
   * 확인이 해소되지 않은 채 페이지가 떠나고, 구글에서 취소하고 돌아왔을 때
   * 갈 곳이 없다(`plan.md` B-0 A안). 넘기지 않으면 링크는 닫기만 한다.
   */
  promoteRef?: React.RefObject<HTMLButtonElement | null>;
}

/**
 * 탈퇴/나가기 블록. **위험 신호는 색이 아니라 배치와 문구로 준다.**
 * 2026-08-27에 근거가 갈렸다 — 이제 `--primary`(0.55)와 `--destructive`(0.38)는
 * 명도로 구분된다. 그래도 색에 기대지 않는 건 **파괴적 동작에 복구 경로가 없기**
 * 때문이다(`research.md` 스타일 시스템). 이 블록이 `/me` 맨 끝인 것과 문구가
 * 결과를 명시하는 것이 실제 신호다.
 */
function AccountExit({
  isAnonymous,
  onConfirm,
  disabled,
  promoteRef,
}: AccountExitProps) {
  // 「연결하러 가기」로 닫았는지 구분한다. ESC·취소·오버레이 클릭은 트리거로
  // 돌아가는 것이 맞으므로 포커스를 옮기는 건 이 의도일 때 하나뿐이다.
  const promoteIntent = useRef(false);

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
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant="outline"
            disabled={disabled}
            className="mt-4 border-destructive/40 text-destructive hover:bg-destructive/5 hover:text-destructive"
          >
            {isAnonymous ? "나가기" : "탈퇴"}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            if (!promoteIntent.current) return;
            promoteIntent.current = false;

            // ref가 없으면 기본 동작(트리거로 복귀)을 그대로 둔다 — 막아만
            // 두고 옮길 곳이 없으면 포커스가 body로 떨어진다.
            const promoteButton = promoteRef?.current;
            if (!promoteButton) return;

            event.preventDefault();
            // focus()가 스크롤까지 해준다. 링크의 「가기」를 참으로 만드는 줄.
            promoteButton.focus();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isAnonymous ? "정말 나가시겠어요?" : "정말 탈퇴하시겠어요?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              내 계정과 저장한 모든 클립이 영구적으로 삭제됩니다. 이 작업은
              되돌릴 수 없어요. 공개한 클립이 있다면 그 공유 링크도 함께
              끊깁니다.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* 승격 유도는 익명에게만. 여기서 `loginWithGoogle()`을 부르지 않는
              이유는 `promoteRef` 주석 참조 — 닫고 위의 진짜 버튼을 가리킨다. */}
          {isAnonymous && (
            <div className="text-center text-sm sm:text-left">
              <p className="text-muted-foreground">
                떠나기 전에 — 구글 계정을 연결하면 클립을 그대로 두고 다른
                기기에서 이어볼 수 있어요.
              </p>
              <AlertDialogCancel
                variant="link"
                disabled={disabled}
                className="mt-1 h-auto p-0"
                onClick={() => {
                  promoteIntent.current = true;
                }}
              >
                구글 계정 연결하러 가기
              </AlertDialogCancel>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={disabled}>취소</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={onConfirm}
              disabled={disabled}
            >
              {isAnonymous ? "삭제하고 나가기" : "삭제하고 탈퇴"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default AccountExit;
