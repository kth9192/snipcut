import {
  BIO_MAX,
  NAME_MAX,
  NAME_MIN,
  ProfileUpdateSchema,
} from "@/features/auth/types/profile";
import { describe, expect, it } from "vitest";

/**
 * better-auth `/update-user`는 body를 검사하지 않는다(1.7.20). 이 스키마가 서버
 * before 훅과 프로필 폼이 같이 쓰는 유일한 경계다. 길이 한도가 없으면 이름 하나가
 * 공개 피드 20행에 그대로 실려 응답이 불어난다 — plan 「프로필 서버 검증」.
 */
const parse = (input: unknown) => ProfileUpdateSchema.safeParse(input);

describe("ProfileUpdateSchema — name", () => {
  it.each([NAME_MIN, NAME_MAX])("%i자는 통과", (n) => {
    expect(parse({ name: "가".repeat(n) }).success).toBe(true);
  });

  it.each([NAME_MIN - 1, NAME_MAX + 1])("%i자는 거부", (n) => {
    expect(parse({ name: "가".repeat(n) }).success).toBe(false);
  });

  it("앞뒤 공백을 잘라서 저장한다", () => {
    const r = parse({ name: "  닉네임  " });
    expect(r.success && r.data.name).toBe("닉네임");
  });

  // 자르기가 길이 검사보다 먼저다 — 공백으로 한도를 채우거나 넘길 수 없다.
  it("공백만으로 채운 이름은 자른 뒤 길이로 거부한다", () => {
    expect(parse({ name: " ".repeat(NAME_MIN) }).success).toBe(false);
  });

  it("공백을 빼면 한도 안인 이름은 통과한다", () => {
    expect(parse({ name: ` ${"가".repeat(NAME_MAX)} ` }).success).toBe(true);
  });

  it("문자열이 아니면 거부한다 — 그대로 두면 Prisma에서 500이 난다", () => {
    expect(parse({ name: 12345 }).success).toBe(false);
  });

  it("거부 메시지는 폼이 그대로 보여 줄 문구다", () => {
    const r = parse({ name: "가".repeat(NAME_MAX + 1) });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toBe(
      `닉네임은 ${NAME_MIN}~${NAME_MAX}자로 입력해주세요`,
    );
  });
});

describe("ProfileUpdateSchema — description", () => {
  it(`${BIO_MAX}자는 통과`, () => {
    expect(parse({ description: "가".repeat(BIO_MAX) }).success).toBe(true);
  });

  it(`${BIO_MAX + 1}자는 거부`, () => {
    const r = parse({ description: "가".repeat(BIO_MAX + 1) });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toBe(
      `소개는 ${BIO_MAX}자 이내로 입력해주세요`,
    );
  });

  it("빈 소개는 통과한다 — 소개를 지우는 저장", () => {
    expect(parse({ description: "" }).success).toBe(true);
  });
});

describe("ProfileUpdateSchema — 허용하지 않는 키", () => {
  // 앱이 쓰지 않는 image도 /update-user로는 아무 값이나 저장됐다. 받지 않는다(2026-11-25 합의).
  it.each(["image", "isAnonymous", "email"])("%s가 있으면 거부한다", (key) => {
    expect(parse({ name: "닉네임", [key]: "x" }).success).toBe(false);
  });

  it("폼이 보내는 모양(name + description)은 통과한다", () => {
    expect(parse({ name: "닉네임", description: "소개" }).success).toBe(true);
  });
});
