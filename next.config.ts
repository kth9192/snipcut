import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // React Compiler off: better-auth useSession(useSyncExternalStore 기반)과 충돌해
  // "Rules of Hooks(훅 순서)" 런타임 에러 발생. better-auth 호환 확인 전까지 비활성.
  reactCompiler: false,

  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  // 개발 중 cloudflared 터널로 접속해 테스트할 때 dev 리소스 cross-origin 차단 해제
  // (YouTube 임베드 봇월이 localhost를 막아 터널 경유 테스트가 필요함)
  allowedDevOrigins: ["*.trycloudflare.com"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
    ],
  },
};

export default nextConfig;
