import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { BRAND_DESCRIPTOR, BRAND_NAME } from "@/lib/brand";

export const alt = `${BRAND_NAME} — ${BRAND_DESCRIPTOR}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Satori는 CSS 변수도 Tailwind도 해석하지 못한다 — 인라인 스타일에 실제 색을
 * 넣어야 한다. 그래서 `globals.css :root`의 oklch 토큰을 sRGB로 환산해 **수동
 * 동기화**한다(불변 제약 「하드코딩 hex 금지」가 닿지 않는 렌더러 밖 영역).
 * ⚠️ 손으로 옮기는 값이라 썩는다 — 2026-09-12에 여섯 중 셋이 낡은 팔레트였다.
 * 그래서 산문이 아니라 검사 F가 globals.css와 대조한다. 주석의 토큰 이름이
 * 대조 키이므로 형식을 바꾸지 말 것.
 */
const COLOR = {
  background: "#f5f5f5", // --background       oklch(0.97 0 0)
  card: "#ececec", // --card             oklch(0.942 0 0)
  foreground: "#1c1c1c", // --foreground       oklch(0.226 0 0)
  mutedForeground: "#6a6a6a", // --muted-foreground oklch(0.524 0 0)
  border: "#d4d4d4", // --border           oklch(0.87 0 0)
  primary: "#df021f", // --primary          oklch(0.57 0.231 26)
} as const;

/**
 * 서브셋 폰트를 따로 두는 이유: Satori는 `woff2`를 못 읽는데 저장소의 본문 폰트는
 * `PretendardVariable.woff2` 하나뿐이라, 그대로 두면 한글이 두부(□)로 나온다.
 * 정적 TTF 원본은 2.6MB씩이라 **이 이미지에 실제로 그려지는 글자 + ASCII**만
 * 남겨 46KB로 줄였다. 문구를 바꾸면 서브셋을 다시 떠야 한다(`done.md`에 절차).
 */
const loadFont = (file: string) =>
  readFile(join(process.cwd(), "app", "fonts", file));

export default async function OpengraphImage() {
  const [bold, medium] = await Promise.all([
    loadFont("Pretendard-og-Bold.ttf"),
    loadFont("Pretendard-og-Medium.ttf"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: COLOR.background,
        }}
      >
        {/* 앱의 작업 패널과 같은 카드 형태 — 공유 카드에서도 같은 제품으로 읽히게 */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            width: 1080,
            height: 510,
            borderRadius: 32,
            border: `1px solid ${COLOR.border}`,
            backgroundColor: COLOR.card,
          }}
        >
          {/* `components/wordmark.tsx`와 같은 조합이지만 Tailwind가 안 도는 곳이라 재구성 */}
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <svg
              width={112}
              height={112}
              viewBox="0 0 24 24"
              fill="none"
              stroke={COLOR.foreground}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 6 H5 V18 H9" />
              <path d="M15 6 H19 V18 H15" />
              <path
                d="M10.5 9 L14 12 L10.5 15 Z"
                fill={COLOR.primary}
                stroke="none"
              />
            </svg>
            <span
              style={{
                fontFamily: "Pretendard",
                fontWeight: 700,
                fontSize: 108,
                letterSpacing: -3,
                color: COLOR.foreground,
              }}
            >
              {BRAND_NAME}
            </span>
          </div>

          <span
            style={{
              fontFamily: "Pretendard",
              fontWeight: 500,
              fontSize: 42,
              letterSpacing: -1,
              color: COLOR.mutedForeground,
            }}
          >
            {BRAND_DESCRIPTOR}
          </span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Pretendard", data: bold, weight: 700, style: "normal" },
        { name: "Pretendard", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
