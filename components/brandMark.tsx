import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-6 stroke-current", className)}
    >
      {/* 구간 트림 브래킷 [ ] */}
      <path d="M9 6 H5 V18 H9" />
      <path d="M15 6 H19 V18 H15" />
      {/* 재생 삼각형 (레드 액센트) */}
      <path d="M10.5 9 L14 12 L10.5 15 Z" className="fill-primary stroke-none" />
    </svg>
  );
}
