import { QueryProvider } from "@/app/queryProvider";
import Footer from "@/components/footer";
import GlobalToast from "@/components/globalToast";
import Gnb from "@/components/gnb";
import { BRAND_DESCRIPTION, BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  variable: "--font-sans",
  weight: "100 900",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

/**
 * `metadataBase` 전용(서버에서만 읽는다). 도메인이 바뀔 때 사람이 갱신하는 걸
 * 잊으면 og:image 절대주소가 조용히 틀려지므로 Vercel이 주는 값을 기본으로 쓴다.
 *
 * `VERCEL_PROJECT_PRODUCTION_URL`은 배포마다 바뀌는 `VERCEL_URL`과 달리 프로젝트의
 * **안정적인 프로덕션 도메인**이다. 커스텀 도메인을 붙이면 `NEXT_PUBLIC_APP_URL`로
 * 덮어쓴다 — `??`가 삼항 전체를 감싸야 이 우선순위가 성립한다.
 */
const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:8080");

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: { default: BRAND_NAME, template: `%s · ${BRAND_NAME}` },
  description: BRAND_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: BRAND_NAME,
    locale: "ko_KR",
    url: "/",
    title: BRAND_NAME,
    description: BRAND_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND_NAME,
    description: BRAND_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className={cn("font-sans", pretendard.variable)}>
      <body className={pretendard.className}>
        <QueryProvider>
          <Gnb />
          {children}
          <Footer />
          <GlobalToast />
        </QueryProvider>
      </body>
    </html>
  );
}
