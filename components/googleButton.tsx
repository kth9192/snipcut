import { cn } from "@/lib/utils";

/**
 * 구글 로그인 브랜드 버튼.
 *
 * shadcn `Button`을 쓰지 않고 따로 둔 이유: 구글 브랜딩 가이드가 배경·테두리·
 * 글자색·로고를 **정확한 브랜드 값**으로 못박는다. 즉 우리 테마 토큰을 받으면
 * 안 되는 지점이라 `--primary` 팔레트를 바꿔도 여기는 그대로 둔다.
 * → `research.md` 스타일 시스템 「예외」 표의 4번째 항목.
 *
 * 색은 Tailwind 임의값(`bg-[#fff]`) 대신 `style`로 넣는다 —
 * `curatorAvatar.tsx`와 같은 방식으로, 토큰 밖이라는 사실을 grep 가능하게 만든다.
 *
 * **의도적으로 벗어난 것**: 가이드가 지정하는 `Google Sans Medium`(14/20) 대신 앱
 * 서체를 쓴다. 버튼 하나 때문에 웹폰트를 추가하는 비용이 이득보다 크고, 브랜딩 가이드
 * 준수는 brand verification **심사 요건**이라 심사를 받지 않기로 한 현재는 강제되지
 * 않는다. 심사를 받기로 하면 이 항목부터 재검토할 것(`plan.md` Phase R).
 */
const GOOGLE = {
  /**
   * light 테마(2026-08-06 가이드 실측). stroke는 **테마에 묶여 있다** —
   * light/dark는 1px inside 필수, neutral(`#F2F2F2`)만 "No stroke"다.
   * 테두리가 싫으면 neutral 테마로 통째로 바꾸는 것이 규격 안의 방법이고,
   * light에서 stroke만 빼는 건 위반이다.
   */
  surface: "#FFFFFF",
  border: "#747775",
  text: "#1F1F1F",
} as const;

/** 공식 4색 "G" 마크. 경로·색을 임의로 바꾸지 말 것(가이드 위반). */
function GoogleMark() {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className="size-[18px] shrink-0"
      focusable="false"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

interface GoogleButtonProps extends Omit<
  React.ComponentProps<"button">,
  "children"
> {
  /**
   * 가이드가 허용하는 문구만 쓴다 — "Google 계정으로 로그인" ·
   * "Google 계정으로 계속하기" · "Google 계정으로 가입하기".
   * 임의 문구("연결하기" 등)는 가이드 위반이므로 맥락은 주변 텍스트로 전달할 것.
   */
  label?: string;
}

export default function GoogleButton({
  label = "Google 계정으로 로그인",
  className,
  ...props
}: GoogleButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        // 패딩만 스펙값이다 — 웹 기준 로고 앞 12px(`px-3`), 로고~텍스트 10px(`gap-2.5`).
        // 높이·로고 크기는 가이드가 강제하지 않는다("종횡비 유지 하에 스케일 조정"만 요구)
        // → `h-10`·18px은 우리 선택이고, GNB의 형제 버튼 높이에 맞춘 값이다.
        // 라운드는 가이드가 사각형·pill을 모두 제공하므로 형제 버튼(rounded-full)에 맞췄다.
        "group relative inline-flex h-10 items-center gap-2.5 cursor-pointer overflow-hidden rounded-full border px-3 text-sm font-semibold",
        "transition-opacity focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
        "disabled:pointer-events-none disabled:opacity-60",
        className,
      )}
      style={{
        backgroundColor: GOOGLE.surface,
        borderColor: GOOGLE.border,
        color: GOOGLE.text,
      }}
      {...props}
    >
      {/* 가이드의 hover 상태는 본문색 8% state layer다. 배경을 직접 바꾸면
          지정 표면색에서 벗어나므로 오버레이로 얹는다. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-[0.08]"
        style={{ backgroundColor: GOOGLE.text }}
      />
      <GoogleMark />
      <span className="relative">{label}</span>
    </button>
  );
}
