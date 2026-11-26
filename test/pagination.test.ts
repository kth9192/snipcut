import { readCursor, scopedCursor } from "@/lib/pagination";
import { describe, expect, it, vi } from "vitest";

/**
 * Prisma의 커서는 findMany의 where 밖 행도 기준점으로 쓴다 — 커서 기준값을 구하는
 * 서브쿼리가 id로만 조회한다(7.10, 2026-11-26 로컬 쿼리 로그). 그래서 비공개 클립이나
 * 남의 좋아요 id를 커서로 주면 그 행의 정렬 위치가 드러났다. `scopedCursor`는 커서
 * 행이 목록 조건 안에 있을 때만 커서로 넘기고, 아니면 `null`로 「빈 페이지」를 알린다.
 */
describe("scopedCursor", () => {
  it("커서가 없으면 조회하지 않고 undefined(첫 페이지)", async () => {
    const exists = vi.fn();
    expect(await scopedCursor(undefined, exists)).toBeUndefined();
    expect(exists).not.toHaveBeenCalled();
  });

  it("목록 조건 안의 행이면 커서를 그대로 돌려준다", async () => {
    const exists = vi.fn().mockResolvedValue({ id: 7 });
    expect(await scopedCursor(7, exists)).toBe(7);
    expect(exists).toHaveBeenCalledWith(7);
  });

  it("목록 조건 밖이거나 없는 행이면 null — 둘을 구분하지 않는다", async () => {
    const exists = vi.fn().mockResolvedValue(null);
    expect(await scopedCursor(7, exists)).toBeNull();
  });
});

describe("readCursor", () => {
  const read = (q: string) => readCursor(new URLSearchParams(q));

  it("양의 정수만 커서로 받는다", () => {
    expect(read("cursor=12")).toBe(12);
    expect(read("")).toBeUndefined();
    expect(read("cursor=0")).toBeUndefined();
    expect(read("cursor=-3")).toBeUndefined();
    expect(read("cursor=1.5")).toBeUndefined();
    expect(read("cursor=abc")).toBeUndefined();
  });

  it("int4를 넘는 커서는 무시한다 — 그대로 넘기면 Prisma가 500을 냈다", () => {
    expect(read("cursor=2147483647")).toBe(2147483647);
    expect(read("cursor=3000000000")).toBeUndefined();
  });
});
