import { QueryProvider } from "@/app/query-provider";
import Footer from "@/components/footer";
import GlobalToast from "@/components/global-toast";
import Gnb from "@/components/gnb";
import { APP_URL } from "@/lib/appUrl";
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
