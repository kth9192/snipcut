import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import React from "react";

interface ShortcutHelpDialogProps {
  children?: React.ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function ShortcutHelpDialog({
  children,
  isOpen,
  onOpenChange,
}: ShortcutHelpDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>

      {/* `DialogDescription`이 없어 Radix가 건 `aria-describedby`가 빈 곳을
        가리키고 있었다(2026-09-07에 시트를 재다 같은 결함으로 발견). */}
      <DialogContent aria-describedby={undefined}>
        <div className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>단축키 도움말</DialogTitle>
          </DialogHeader>
          <div className="space-x-2">
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs font-semibold">
              Space
            </kbd>
            <span>재생/일시정지</span>
          </div>
          <div className="space-x-2">
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs font-semibold">
              M
            </kbd>
            <span>음소거/해제</span>
          </div>
          <div className="space-x-2">
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs font-semibold">
              ←
            </kbd>
            <span>10초 뒤로</span>
          </div>
          <div className="space-x-2">
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs font-semibold">
              →
            </kbd>
            <span>10초 앞으로</span>
          </div>

          <div className="space-x-2">
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs font-semibold">
              I
            </kbd>
            <span>클립 시작점(in) 설정</span>
          </div>
          <div className="space-x-2">
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs font-semibold">
              O
            </kbd>
            <span>클립 끝점(out) 설정</span>
          </div>
          <div className="flex items-center gap-2">
            <div>이름 입력창에 있을때</div>
            <div>+</div>
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs font-semibold">
              Enter
            </kbd>
            <div>클립 이름 입력 중 저장</div>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs font-semibold">
              Shift
            </kbd>
            <div>+</div>
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs font-semibold">
              ?
            </kbd>
            <div>단축키 도움말 열기</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ShortcutHelpDialog;
