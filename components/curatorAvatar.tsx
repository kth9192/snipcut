import { cn } from "@/lib/utils";

interface CuratorAvatarProps {
  /** 이니셜로 쓸 이름(닉네임) */
  name: string;
  /** 배경색 결정용 시드 — user.id */
  seed: string;
  /** 크기 등 오버라이드 (기본 size-6 text-xs) */
  className?: string;
}

// 시드에서 색상(hue)을 결정. 특정 유저를 시각적으로 구별하기 위한 '생성된 정체성 색'이라
// 테마 토큰이 아니라 시드에서 계산한다(하드코딩 hex 아님, HSL 계산값).
function hashHue(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 360;
  }
  return h;
}

export default function CuratorAvatar({
  name,
  seed,
  className,
}: CuratorAvatarProps) {
  // Array.from으로 서로게이트 페어/이모지 안전하게 첫 글자 추출
  const initial = (Array.from(name.trim())[0] ?? "?").toUpperCase();

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white select-none",
        className,
      )}
      style={{ backgroundColor: `hsl(${hashHue(seed)} 60% 45%)` }}
    >
      {initial}
    </span>
  );
}
