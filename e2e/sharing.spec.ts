import { expect, test } from "@playwright/test";
import { db } from "./db";
import { createClip, signInAnonymously, uniqueName } from "./helpers";

test("S4 공개로 바꾸면 쿠키 없는 사람도 공유 주소로 본다", async ({ page, browser }) => {
  await signInAnonymously(page);
  const name = uniqueName("S4");
  const clip = await createClip(page, name);

  await page.goto("/me/clips");
  await page.getByRole("switch", { name: `${name} 공개` }).click();
  await expect
    .poll(async () => (await db.video.findUnique({ where: { id: clip.id } }))?.isPublic)
    .toBe(true);

  const stranger = await browser.newContext({ baseURL: test.info().project.use.baseURL });
  const other = await stranger.newPage();
  const res = await other.goto(`/clip/${clip.id}`);
  expect(res?.status()).toBe(200);
  await expect(other.getByText(name).first()).toBeVisible();
  await stranger.close();
});

test("S5 비공개 클립은 남에게 내용이 보이지 않는다", async ({ page, browser }) => {
  await signInAnonymously(page);
  const name = uniqueName("S5");
  const clip = await createClip(page, name);

  const stranger = await browser.newContext({ baseURL: test.info().project.use.baseURL });
  const other = await stranger.newPage();
  await other.goto(`/clip/${clip.id}`);
  // 응답 코드는 보지 않는다 — app/loading.tsx·app/(public)/loading.tsx가 스트리밍을
  // 먼저 열어 notFound()여도 200이다(2026-11-23 실측: 둘 다 빼면 404). 지키는 것은 내용이다.
  await expect(other.getByText("클립을 찾을 수 없어요")).toBeVisible();
  expect(await other.content()).not.toContain(name);
  await stranger.close();
});
