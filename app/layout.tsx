import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter, Geist } from "next/font/google";
import classnames from "classnames";
import Gnb from "@/features/auth/components/gnb";
import { QueryProvider } from "@/app/queryProvider";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const inter = Inter({ subsets: ["latin"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Youtube-clipper",
  description: "유튜브 영상의 구간을 잘라 저장하고 공유하는 클립 도구",
  icons: {
    icon: "favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className={classnames(inter.className, "bg-[#F3F5F8]")}>
        <QueryProvider>
          <Gnb />
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
