import { Menu } from "lucide-react";
import { Button } from "./ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";

function GnbMenu() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant={"ghost"}
          size="icon"
          className="size-11"
          aria-label="메뉴 열기"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      {/* Radix는 `aria-describedby`를 **무조건** 건다 — `SheetDescription`을 안 쓰면
        없는 id를 가리킨다(실측 2026-09-07). 제목 「메뉴」가 이미 다 말하므로
        설명을 지어내지 않고 속성을 끈다. 타입·린트가 못 잡는 자리다(R23). */}
      <SheetContent aria-describedby={undefined}>
        <SheetHeader>
          <SheetTitle>메뉴</SheetTitle>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}

export default GnbMenu;
