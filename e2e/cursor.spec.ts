import { expect, test, type Page } from "@playwright/test";
import { db } from "./db";
import { createClip, signInAnonymously, uniqueName } from "./helpers";

// 커서는 그 목록에 실제로 보이는 행일 때만 기준점이 된다. 목록 밖 행(비공개 클립, 남의
// 좋아요·북마크)을 커서로 주면 없는 id와 똑같이 빈 페이지다 — 다르면 그 행의 존재와
// 정렬 위치(좋아요·북마크 이름순이면 비공개 제목의 사전순 위치)가 드러난다.
// Prisma 커서의 기준값 서브쿼리는 where를 적용하지 않는다(2026-11-26 로컬 쿼리 로그).

const MISSING_ID = 2_000_000_000; // int4 안에서 존재하지 않을 id

async function getList(page: Page, path: string) {
  return page.evaluate(async (url) => {
    const res = await fetch(url);
    const body = await res.json();
    return { status: res.status, names: (body.result as { name: string }[]).map((c) => c.name) };
  }, path);
}

test("S8 목록 밖 행은 커서가 되지 못한다 — 비공개 클립·남의 좋아요/북마크는 없는 id와 같다", async ({ page, browser }) => {
  // A: 공개 클립 둘과 비공개 클립 V. V는 A가 좋아요·북마크해 둔다.
  await signInAnonymously(page);
  const old = await createClip(page, uniqueName("S8 공개-옛"));
  const fresh = await createClip(page, uniqueName("S8 공개-새"));
  const secret = await createClip(page, uniqueName("S8 Mango 비공개"));
  await db.video.updateMany({ where: { id: { in: [old.id, fresh.id] } }, data: { isPublic: true } });
  const userA = old.userId;
  const likeOnSecret = await db.like.create({ data: { userId: userA, videoId: secret.id } });
  const bookmarkOnSecret = await db.bookmark.create({ data: { userId: userA, videoId: secret.id } });

  // 공개 피드 — curatorId로 A의 클립만 보게 해 다른 시나리오의 공개 클립과 섞이지 않게 한다.
  const feed = (cursor: number) => getList(page, `/api/video/public?curatorId=${userA}&cursor=${cursor}`);
  expect(await feed(fresh.id)).toEqual({ status: 200, names: [old.name] }); // 정상 커서는 이어진다
  expect(await feed(secret.id)).toEqual({ status: 200, names: [] });
  expect(await feed(MISSING_ID)).toEqual({ status: 200, names: [] });

  // B: 자기 공개 클립 셋을 좋아요·북마크한 상태에서 A의 행 id를 커서로 쓴다(이름순).
  const ctx = await browser.newContext({ baseURL: test.info().project.use.baseURL });
  const other = await ctx.newPage();
  await signInAnonymously(other);
  const anchors = [];
  for (const n of ["Apple", "Melon", "Zebra"]) anchors.push(await createClip(other, uniqueName(`S8 ${n}`)));
  await db.video.updateMany({ where: { id: { in: anchors.map((a) => a.id) } }, data: { isPublic: true } });
  const userB = anchors[0].userId;
  await db.like.createMany({ data: anchors.map((a) => ({ userId: userB, videoId: a.id })) });
  await db.bookmark.createMany({ data: anchors.map((a) => ({ userId: userB, videoId: a.id })) });

  for (const [route, foreignId] of [["liked", likeOnSecret.id], ["bookmarked", bookmarkOnSecret.id]] as const) {
    const list = (cursor: number) => getList(other, `/api/video/${route}?sort=name&cursor=${cursor}`);
    expect.soft(await list(foreignId), `${route}: 남의 행 커서`).toEqual({ status: 200, names: [] });
    expect.soft(await list(MISSING_ID), `${route}: 없는 id 커서`).toEqual({ status: 200, names: [] });
  }

  await ctx.close();
});
