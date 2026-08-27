/**
 * `/sitemap.xml`을 생성한다. `/explore`가 목록을 클라이언트에서 부르고 앞으로 피드로
 * 바뀌면 크롤러가 `/clip/[id]` 링크를 딸 방법이 여기 말고 없다 — 색인의 유일한 통로다.
 *
 * ⛔ `isPublic: true` 필터가 이 파일의 급소다. 여기서 새면 비공개 클립 URL을 구글에
 * **직접 제출하는** 사고가 된다.
 *
 * ⚠️ 큐레이터 조건은 `app/curator/[id]/page.tsx`의 `count === 0 → noindex`와 **짝이다.**
 * 한쪽만 바뀌면 sitemap이 noindex 페이지를 제출해 Search Console이 모순을 경고한다.
 * (`some`과 `count > 0`은 같은 말이라 표현이 달라도 뜻은 안 갈린다.)
 *
 * ⚠️ 클립의 `lastModified`가 반쪽이다 — `Video`엔 `createAt`뿐이라 제목·구간을 고쳐도
 * 안 움직인다. `duration` 마이그레이션 때 `updatedAt`을 같이 붙이고 여기를 한 줄 고친다.
 */

import { APP_URL } from "@/lib/appUrl";
import client from "@/lib/db";
import { MetadataRoute } from "next";

// 빌드 시점에 구우면 새 공개 클립이 재배포 전까지 안 뜬다. publish-on-share로 클립이
// 들어오는 서비스라 한 시간마다 다시 만든다.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [clips, curators] = await Promise.all([
    client.video.findMany({
      where: { isPublic: true },
      select: { id: true, createAt: true },
    }),

    client.user.findMany({
      where: { videos: { some: { isPublic: true } } },
      select: { id: true, updatedAt: true },
    }),
  ]);

  return [
    { url: `${APP_URL}/` },
    { url: `${APP_URL}/explore` },
    { url: `${APP_URL}/privacy` },
    { url: `${APP_URL}/terms` },
    ...clips.map((clip) => ({
      url: `${APP_URL}/clip/${clip.id}`,
      lastModified: clip.createAt,
    })),
    ...curators.map((curator) => ({
      url: `${APP_URL}/curator/${curator.id}`,
      lastModified: curator.updatedAt,
    })),
  ];
}
