import { INT4_MAX, parsePositiveInt4 } from "@/lib/int4";
import { describe, expect, it } from "vitest";

// 주소의 id·커서가 int4를 넘거나 정수가 아니면 Prisma가 500을 냈다(2026-11-26 운영 실측).
describe("parsePositiveInt4", () => {
  it.each([
    ["1", 1],
    ["42", 42],
    [String(INT4_MAX), INT4_MAX],
  ])("%s → %i", (input, expected) => {
    expect(parsePositiveInt4(input)).toBe(expected);
  });

  it.each([
    "0",
    "-1",
    "1.5",
    String(INT4_MAX + 1),
    "3000000000",
    "abc",
    "",
    "NaN",
    "Infinity",
  ])("%s → undefined", (input) => {
    expect(parsePositiveInt4(input)).toBeUndefined();
  });

  it("null·undefined → undefined", () => {
    expect(parsePositiveInt4(null)).toBeUndefined();
    expect(parsePositiveInt4(undefined)).toBeUndefined();
  });
});
