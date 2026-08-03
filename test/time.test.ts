import { describe, expect, it } from "vitest";
import { convertIndicatorFormat } from "../features/video/utils/time";

/**
 * 표시 규칙: **맨 앞 단위만 zero-pad하지 않는다** (미디어 플레이어 관례).
 * 1시간 미만 → `M:SS` · 1시간 이상 → `H:MM:SS`
 *
 * 회귀 방지 — 이 파일의 존재 이유:
 * 수정 전엔 60초 이상 분기만 분을 채워 `0:33`과 `02:35`가 섞여 나왔다.
 * 같은 화면(클립 목록·뷰어 리드아웃)과 OG description에 두 형식이 함께 노출됐다.
 */
describe("convertIndicatorFormat", () => {
  it("1시간 미만은 분을 채우지 않는다 (M:SS)", () => {
    expect(convertIndicatorFormat(0)).toBe("0:00");
    expect(convertIndicatorFormat(5)).toBe("0:05");
    expect(convertIndicatorFormat(33)).toBe("0:33");
    expect(convertIndicatorFormat(59)).toBe("0:59");
    expect(convertIndicatorFormat(155)).toBe("2:35");
    expect(convertIndicatorFormat(600)).toBe("10:00");
    expect(convertIndicatorFormat(3599)).toBe("59:59");
  });

  it("1시간 이상은 분·초를 채운다 (H:MM:SS)", () => {
    expect(convertIndicatorFormat(3600)).toBe("1:00:00");
    expect(convertIndicatorFormat(3903)).toBe("1:05:03");
    expect(convertIndicatorFormat(7325)).toBe("2:02:05");
    expect(convertIndicatorFormat(36000)).toBe("10:00:00");
  });

  it("경계에서 형식이 바뀐다", () => {
    expect(convertIndicatorFormat(59)).toBe("0:59");
    expect(convertIndicatorFormat(60)).toBe("1:00");
    expect(convertIndicatorFormat(3599)).toBe("59:59");
    expect(convertIndicatorFormat(3600)).toBe("1:00:00");
  });

  it("소수점 초는 버린다 (currentTime이 실수로 들어온다)", () => {
    expect(convertIndicatorFormat(33.9)).toBe("0:33");
    expect(convertIndicatorFormat(3903.4)).toBe("1:05:03");
  });
});
