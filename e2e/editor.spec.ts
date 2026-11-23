import { expect, test } from "@playwright/test";
import { db } from "./db";
import { YT_DURATION, YT_ID, uniqueName } from "./helpers";

test("S1 비로그인 저장 — 키보드로 고친 구간·길이·비공개가 DB에 그대로 남는다", async ({ page, context }) => {
  const name = uniqueName("S1");

  await page.goto("/");
  await page
    .getByPlaceholder("유튜브 주소 붙여넣기")
    .fill(`https://www.youtube.com/watch?v=${YT_ID}&start=10&end=13`);
  await page.getByRole("button", { name: "영상 가져오기" }).click();

  // start·end 파라미터는 영상 길이를 읽은 뒤 반영된다(handleDuration).
  const end = page.getByRole("slider", { name: "구간 끝" });
  await expect(end).toHaveAttribute("aria-valuenow", "13", { timeout: 30_000 });
  await end.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(end).toHaveAttribute("aria-valuenow", "15");

  await page.getByPlaceholder("클립 이름").fill(name);
  const saved = page.waitForResponse(
    (r) => r.url().endsWith("/api/video") && r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "저장", exact: true }).click();
  expect((await saved).ok()).toBe(true);

  // 로그인을 거치지 않고 저장 순간 익명 세션이 생긴다.
  expect((await context.cookies()).some((c) => c.name.includes("session_token"))).toBe(true);

  const clip = await db.video.findFirstOrThrow({
    where: { name },
    include: { user: { select: { isAnonymous: true } } },
  });
  expect(clip).toMatchObject({
    startAt: 10,
    endAt: 15,
    duration: YT_DURATION,
    youtubeId: YT_ID,
    isPublic: false,
  });
  expect(clip.user.isAnonymous).toBe(true);
});
