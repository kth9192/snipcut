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
} from "@/components/ui/alert-dialog";
import Link from "next/link";

interface AccountExitDialogProps {
  isAnonymous: boolean;
  onConfirm: () => void;
  disabled?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * **같은 화면에 승격 버튼(`GoogleButton`)이 있을 때만** 넘긴다. 넘기면 닫은 뒤
   * 그 버튼으로 포커스를 옮기고, 안 넘기면 그 버튼이 있는 곳(`/me#account`)으로
   * **이동**시킨다. 두 모양이 다 필요한 이유는 호출부가 둘이기 때문이다 —
   * `/me`의 계정 섹션(버튼이 바로 위에 있다)과 GNB(그 화면에 버튼이 없다).
   *
   * 어느 쪽이든 **승격을 여기서 실행하지는 않는다** — 떠나려고 연 창에서 구글
   * 리다이렉트가 시작되면 확인이 해소되지 않은 채 페이지가 떠나고, 구글에서
   * 취소하고 돌아왔을 때 갈 곳이 없다(`plan.md` B-0 A안).
   */
  promoteRef?: React.RefObject<HTMLButtonElement | null>;
}

/**
 * 계정 이탈 확인 다이얼로그. **트리거를 안 갖는다(controlled 전용)** —
 * `DropdownMenuItem`이 `AlertDialogTrigger`를 겸하면 메뉴가 닫히며 다이얼로그가
 * 같이 언마운트되므로, 여는 쪽이 상태를 들고 메뉴 **바깥**에 이걸 놓아야 한다.
 *
 * 문구가 여기 한 벌만 있는 게 요점이다 — 2026-09-04에 GNB용 사본이 따로 생겼다가
 * **제목만 「탈퇴」로 갈라졌다.** 익명에겐 탈퇴할 계정이 없으므로 그건 틀린 말이었다.
 */
function AccountExitDialog({
  isAnonymous,
  onConfirm,
  disabled,
  open,
  onOpenChange,
  promoteRef,
}: AccountExitDialogProps) {
  // 「연결하러 가기」로 닫았는지 구분한다. ESC·취소·오버레이 클릭은 트리거로
  // 돌아가는 것이 맞으므로 포커스를 옮기는 건 이 의도일 때 하나뿐이다.
  const promoteIntent = useRef(false);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        onCloseAutoFocus={(event) => {
          if (!promoteIntent.current) return;
          promoteIntent.current = false;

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
            내 계정과 저장한 모든 클립이 영구적으로 삭제됩니다. 이 작업은 되돌릴
            수 없어요. 공개한 클립이 있다면 그 공유 링크도 함께 끊깁니다.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* 승격 유도는 익명에게만. 여기서 `loginWithGoogle()`을 부르지 않는
            이유는 `promoteRef` 주석 참조 — 닫고 진짜 버튼을 가리키거나, 그
            버튼이 있는 곳으로 보낸다. */}
        {isAnonymous && (
          <div className="text-center text-sm sm:text-left">
            <p className="text-muted-foreground">
              떠나기 전에 — 구글 계정을 연결하면 클립을 그대로 두고 다른 기기에서
              이어볼 수 있어요.
            </p>
            {promoteRef ? (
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
            ) : (
              <AlertDialogCancel
                asChild
                variant="link"
                disabled={disabled}
                className="mt-1 h-auto p-0"
              >
                <Link href="/me#account">구글 계정 연결하러 가기</Link>
              </AlertDialogCancel>
            )}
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
  );
}

export default AccountExitDialog;
