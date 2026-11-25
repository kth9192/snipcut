import { expect, test } from "@playwright/test";
import { db } from "./db";
import { createClip, signInAnonymously, uniqueName } from "./helpers";

test("S6 익명 나가기 — 계정과 클립이 모두 지워진다", async ({ page }) => {
  await signInAnonymously(page);
  const clip = await createClip(page, uniqueName("S6"));
  const userId = clip.userId;

  await page.goto("/me");
  await page.getByRole("main").getByRole("button", { name: "나가기", exact: true }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "삭제하고 나가기" }).click();
  await expect(page).toHaveURL("/");

  await expect.poll(() => db.user.count({ where: { id: userId } })).toBe(0);
  expect(await db.video.count({ where: { userId } })).toBe(0);
});
