import { describe, expect, it } from "vitest";
import { isAuthorizedCron } from "../lib/cron-help";

const SECRET = "s3cret-value";

describe("isAuthorizedCron", () => {
  it("정확한 Bearer 토큰만 통과한다", () => {
    expect(isAuthorizedCron(`Bearer ${SECRET}`, SECRET)).toBe(true);
  });

  it("시크릿이 설정돼 있어도 값이 틀리면 거부한다", () => {
    const wrong = [
      "Bearer wrong-value",
      `Bearer ${SECRET} `, // 뒤 공백
      `bearer ${SECRET}`, // 스킴 대소문자
      SECRET, // 스킴 누락
      "",
    ];

    for (const authorization of wrong) {
      expect(isAuthorizedCron(authorization, SECRET), authorization).toBe(false);
    }
  });

  /**
   * 회귀 방지 — 이 케이스가 이 파일의 존재 이유다.
   *
   * 수정 전 라우트는 `Bearer ${process.env.CRON_SECRET}`와 문자열 비교만 했다.
   * 시크릿이 없으면 기대값이 리터럴 "Bearer undefined"가 되어, 그 문자열을
   * 보내는 것만으로 계정 삭제 API가 열렸다.
   */
  it("시크릿이 없으면 'Bearer undefined'로도 뚫리지 않는다", () => {
    expect(isAuthorizedCron("Bearer undefined", undefined)).toBe(false);
  });

  it("시크릿이 없으면 어떤 요청도 거부한다 (fail-closed)", () => {
    expect(isAuthorizedCron(null, undefined)).toBe(false);
    expect(isAuthorizedCron("Bearer anything", undefined)).toBe(false);
  });

  it("시크릿이 빈 문자열이어도 거부한다", () => {
    expect(isAuthorizedCron("Bearer ", "")).toBe(false);
    expect(isAuthorizedCron("Bearer", "")).toBe(false);
  });

  it("Authorization 헤더가 없으면 거부한다", () => {
    expect(isAuthorizedCron(null, SECRET)).toBe(false);
  });
});
