import { QueryProvider } from "@/app/queryProvider";
import Footer from "@/components/footer";
import GlobalToast from "@/components/globalToast";
import Gnb from "@/components/gnb";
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
  title: "Snipcut",
  description: "유튜브 영상의 구간을 잘라 저장하고 공유하는 클립 도구",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={cn("font-sans", pretendard.variable)}>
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
