import { BrandMark } from "@/components/brand-mark";
import { BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * 마크 + 이름을 한 벌로 고정한 워드마크. 자리마다 크기·자간을 다시 짜지 않도록
 * 조합을 여기서만 정의한다(GNB·히어로·폴백 썸네일이 같은 비율을 공유).
 *
 * 색은 상속받는다 — 감싸는 쪽에서 `text-*`를 주면 마크의 브래킷도 함께 따라간다
 * (`BrandMark`가 `stroke-current`). 재생 삼각형만 브랜드 액센트로 남는다.
 */
const SIZES = {
  sm: { mark: "size-5", text: "text-xl", gap: "gap-2" },
  md: { mark: "size-7", text: "text-2xl", gap: "gap-2" },
  lg: { mark: "size-10", text: "text-5xl", gap: "gap-3" },
} as const;

interface WordmarkProps {
  size?: keyof typeof SIZES;
  className?: string;
}

export function Wordmark({ size = "sm", className }: WordmarkProps) {
  const { mark, text, gap } = SIZES[size];

  return (
    <span className={cn("flex items-center", gap, className)}>
      <BrandMark className={mark} />
      <span className={cn("font-heading font-bold tracking-tight", text)}>
        {BRAND_NAME}
      </span>
    </span>
  );
}
