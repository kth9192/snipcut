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

// 폼을 거치지 않고 /update-user를 직접 부른다 — 길이 한도가 브라우저에만 있으면
// 여기서 뚫린다(plan 「프로필 서버 검증」).
test("S7 프로필 한도는 서버가 지킨다 — 21자 이름·image는 400, 정상 이름은 잘라서 저장", async ({ page }) => {
  await signInAnonymously(page);

  const statuses = await page.evaluate(async () => {
    const update = (body: unknown) =>
      fetch("/api/auth/update-user", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }).then((r) => r.status);
    return {
      tooLong: await update({ name: "가".repeat(21) }),
      image: await update({ name: "닉네임", image: "https://example.com/a.png" }),
      ok: await update({ name: "  새 닉네임  " }),
    };
  });
  expect(statuses).toEqual({ tooLong: 400, image: 400, ok: 200 });

  const userId = await page.evaluate(async () => {
    const res = await fetch("/api/auth/get-session");
    return (await res.json()).user.id as string;
  });
  const user = await db.user.findUnique({ where: { id: userId }, select: { name: true, image: true } });
  expect(user).toEqual({ name: "새 닉네임", image: null });
});
