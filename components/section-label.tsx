import { cn } from "@/lib/utils";
import React from "react";

// 섹션 라벨은 **앱 전체가 하나를 쓴다** — `/me` 허브의 섹션들과 홈의 「내 클립」.
// 클래스 문자열로 두었을 때 `app/me`의 상수와 `app/page.tsx`의 인라인으로 갈려
// 있었다(주석은 「하나를 쓴다」고 적혀 있었지만 사실이 아니었다). 여기가 정본이다.
interface SectionLabelProps {
  className?: string;
  children: React.ReactNode;
}

function SectionLabel({ className, children }: SectionLabelProps) {
  return (
    <h2
      className={cn(
        "font-heading text-xs font-semibold uppercase tracking-widest text-muted-foreground",
        className,
      )}
    >
      {children}
    </h2>
  );
}

export default SectionLabel;
