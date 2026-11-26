import { expect, test } from "@playwright/test";
import { db } from "./db";
import { createClip, signInAnonymously, uniqueName } from "./helpers";

// 클립 주소의 id는 남의 것·없는 것·읽을 수 없는 것이 모두 같은 404다. 예전엔 DELETE가
// id를 검사하지 않았고, 남의 클립을 지우거나 고치려 하면 Prisma P2025로 500이 났다.
// int4를 넘는 id도 Prisma 오류로 500이었다(2026-11-26).

test("S9 클립 id — 남의 것·없는 것·읽을 수 없는 것은 모두 404, 내 것은 지워진다", async ({ page, browser }) => {
  await signInAnonymously(page);
  const mine = await createClip(page, uniqueName("S9 내 것"));

  const ctx = await browser.newContext({ baseURL: test.info().project.use.baseURL });
  const other = await ctx.newPage();
  await signInAnonymously(other);
  const theirs = await createClip(other, uniqueName("S9 남의 것"));
  await ctx.close();

  const statuses = await page.evaluate(
    async ({ mineId, theirsId }) => {
      const call = (method: string, id: string | number, body?: unknown) =>
        fetch(`/api/video/${id}`, {
          method,
          headers: { "content-type": "application/json" },
          body: body ? JSON.stringify(body) : undefined,
        }).then((r) => r.status);
      return {
        getAbc: await call("GET", "abc"),
        getHuge: await call("GET", "3000000000"),
        patchTheirs: await call("PATCH", theirsId, { isPublic: true }),
        patchHuge: await call("PATCH", "3000000000", { isPublic: true }),
        deleteTheirs: await call("DELETE", theirsId),
        deleteAbc: await call("DELETE", "abc"),
        deleteFraction: await call("DELETE", "1.5"),
        deleteMine: await call("DELETE", mineId),
        deleteMineAgain: await call("DELETE", mineId),
      };
    },
    { mineId: mine.id, theirsId: theirs.id },
  );

  expect(statuses).toEqual({
    getAbc: 404,
    getHuge: 404,
    patchTheirs: 404,
    patchHuge: 404,
    deleteTheirs: 404,
    deleteAbc: 404,
    deleteFraction: 404,
    deleteMine: 200,
    deleteMineAgain: 404,
  });

  // 남의 클립은 그대로이고 공개로 바뀌지도 않았다.
  expect(await db.video.findUnique({ where: { id: theirs.id }, select: { isPublic: true } })).toEqual({ isPublic: false });
  expect(await db.video.count({ where: { id: mine.id } })).toBe(0);
});
