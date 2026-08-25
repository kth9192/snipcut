import { cn } from "@/lib/utils";

interface CustomSpinnerProps {
  className?: string;
}

function CustomSpinner({ className }: CustomSpinnerProps) {
  return (
    <div role="status">
      <svg
        aria-hidden="true"
        className={cn("size-8 animate-spin", className)}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 트랙 — 한 바퀴 전체. 호가 지나갈 자리를 흐리게 남긴다 */}
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
          className="opacity-25"
        />
        {/* 호 — 오른쪽 중앙에서 위쪽 중앙까지 1/4 바퀴. 이게 도는 게 보이는 부분이다 */}
        <path
          d="M22 12A10 10 0 0 0 12 2"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span className="sr-only">Loading...</span>
    </div>
  );
}

export default CustomSpinner;
