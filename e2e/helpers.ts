import { expect, type Page } from "@playwright/test";
import { db } from "./db";

// 시드에 있는 영상 — 운영에서 재생되는 것이 확인된 원본이다(scripts/seed-content.ts).
export const YT_ID = "H14bBuluwB8";
export const YT_DURATION = 373;

// 테스트끼리 이름이 겹치지 않게 한다. DB 조회도 이 이름으로 한다.
export function uniqueName(prefix: string) {
  return `${prefix} ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

// 준비 단계는 화면 대신 실제 API로 끝낸다. 페이지 안에서 fetch해야 브라우저가 Origin과
// 쿠키를 붙여 better-auth의 출처 검사를 실제와 같게 거친다.
export async function signInAnonymously(page: Page) {
  await page.goto("/");
  const status = await page.evaluate(async () => {
    const res = await fetch("/api/auth/sign-in/anonymous", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    return res.status;
  });
  expect(status).toBe(200);
}

export async function createClip(page: Page, name: string, range = { startAt: 10, endAt: 13 }) {
  const status = await page.evaluate(async (data) => {
    const res = await fetch("/api/video", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ data }),
    });
    return res.status;
  }, { name, ...range, youtubeId: YT_ID, duration: YT_DURATION });
  expect(status).toBeLessThan(300);
  return db.video.findFirstOrThrow({ where: { name } });
}
