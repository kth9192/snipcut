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
  // `/me/*`는 로그인해야 내용이 있는 개인 화면이라 색인 대상이 아니다. robots.txt의
  // disallow가 아니라 noindex인 이유는 `app/robots.ts` 주석에 있다 — GNB가 루트
  // 레이아웃이라 `/me/bookmarked` 링크가 모든 페이지에 있고, 막힌 채 발견되면 크롤러가
  // 들어오지 못한 상태로 URL만 색인된다.
  //
  // ⚠️ `Metadata.robots`(`app/curator/[id]`의 0클립 noindex)와 수단이 갈리는 건 의도다.
  // 저건 `count === 0`이라 **데이터에 매달린 조건부**여서 코드에 있어야 하고, 이건 라우트
  // 전체에 걸리는 **무조건 정책**이라 라우트 설정에 있는 게 맞다. 하위 라우트가 늘어도
  // 따라오므로 페이지마다 다시 선언할 필요가 없다.
  //
  // `X-Robots-Tag`는 구글이 meta 태그와 동일하게 취급하는 1급 수단이다.
  async headers() {
    return [
      {
        source: "/me/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
};

export default nextConfig;
