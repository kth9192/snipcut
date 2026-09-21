import { APP_URL } from "@/lib/app-url";
import type { MetadataRoute } from "next";

/**
 * `/robots.txt`를 생성한다. sitemap 주소는 **절대 경로여야** 하므로 `APP_URL`을 쓴다 —
 * `app/layout.tsx`의 `metadataBase`와 같은 값이라 도메인이 한 곳에서 온다.
 *
 * ⚠️ **`/me/*`는 여기 없다. 일부러다.** disallow는 크롤링을 막지 색인을 막지 않는데,
 * GNB가 루트 레이아웃이라 `/me/bookmarked` 링크가 모든 페이지에 있어 구글이 URL을
 * 발견한다. 막힌 채 발견되면 URL만 색인돼 「정보를 제공할 수 없습니다」로 뜬다.
 * 게다가 disallow와 noindex를 같이 걸면 **크롤러가 못 들어가 noindex를 못 읽는다.**
 * 그래서 링크가 있는 `/me/*`는 `next.config.ts`의 `X-Robots-Tag: noindex` 헤더가 맡고,
 * 링크가 없는 `/api/`만 여기서 막는다. 갈리는 근거는 「링크되어 있는가」다.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
