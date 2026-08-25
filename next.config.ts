import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // React Compiler on (2026-07-28). 오래 "라이브러리 비호환"으로 꺼뒀으나 실제 원인은
  // 우리 코드였다 — zustand 스토어를 `systemStore`로 명명해 컴파일러가 훅으로 인식하지 못하고
  // 조건문 안으로 호이스팅 → "훅 순서 변경" 런타임 에러. `useSystemStore`로 고쳐 해소.
  // ⚠️ 스토어·커스텀 훅은 반드시 `use` 접두사로. 어기면 린트도 컴파일러도 못 잡는다. rules.md R3.
  reactCompiler: true,
  typedRoutes: true,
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
