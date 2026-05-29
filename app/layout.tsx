import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import classnames from "classnames";
import Header from "@/features/auth/components/Header";
import { SWRProvider } from "@/app/swrProvider";

const inter = Inter({ subsets: ["latin"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "youtube-cutter",
  description: "youtube-cutter",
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
    <html lang="en">
      <body className={classnames(inter.className, "bg-[#F3F5F8]")}>
        <SWRProvider>
          <Header />
          {children}
        </SWRProvider>
      </body>
    </html>
  );
}
