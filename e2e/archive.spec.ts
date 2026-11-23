import { expect, test } from "@playwright/test";
import { createClip, signInAnonymously, uniqueName } from "./helpers";

test("S2 내 클립 제목 검색 — 맞는 클립만 남는다", async ({ page }) => {
  await signInAnonymously(page);
  const lecture = uniqueName("강의 요약");
  const song = uniqueName("노래 하이라이트");
  await createClip(page, lecture);
  await createClip(page, song);

  await page.goto("/me/clips");
  // 검색 전에는 둘 다 보여야 검색이 실제로 걸렀다고 말할 수 있다.
  await expect(page.getByText(lecture).first()).toBeVisible();
  await expect(page.getByText(song).first()).toBeVisible();

  const search = page.getByRole("textbox", { name: "클립 제목으로 검색" });
  await search.fill("강의");
  await search.press("Enter");

  await expect(page).toHaveURL(/title=/);
  await expect(page.getByText(lecture).first()).toBeVisible();
  await expect(page.getByText(song)).toHaveCount(0);
});

test("S3 구간 반복 — 끝에 닿으면 시작으로 돌아간다", async ({ page }) => {
  await signInAnonymously(page);
  const clip = await createClip(page, uniqueName("S3"), { startAt: 10, endAt: 13 });

  await page.goto(`/me/clips/${clip.id}`);

  // react-player v3가 만드는 요소의 currentTime을 직접 읽는다(player.tsx와 같은 방식).
  const readTime = () =>
    page.evaluate(
      () => (document.querySelector("youtube-video") as HTMLMediaElement | null)?.currentTime ?? -1,
    );

  // 끝 근처까지 재생된 다음에야 「돌아갔다」를 판정할 수 있다 — 시작 전의 0과 구분한다.
  await expect.poll(readTime, { timeout: 30_000, intervals: [200] }).toBeGreaterThan(12.5);
  await expect.poll(readTime, { timeout: 5_000, intervals: [200] }).toBeLessThan(11);
});
