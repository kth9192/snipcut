import { describe, expect, it } from "vitest";
import {
  convertIndicatorFormat,
  convertSliderFormat,
} from "../features/video/utils/time";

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

/**
 * 표시 규칙: 공백은 단위 **사이**에만 있다. `시간 분` · `분 초` · `초`.
 *
 * 회귀 방지 — 위 형식과 같은 계열의 결함을 실제로 냈다:
 * 분 분기만 규칙이 반대(`55분29초 `)라 계측 주석이 「55분29초 에서 30초」로 나왔다.
 * 끝 공백이라 눈에 안 띄고, 문서 넷은 처음부터 「55분 29초」로 적고 있었다.
 * 그래서 마지막 케이스는 **소비자가 만드는 문장**을 그대로 조립해 본다.
 */
describe("convertSliderFormat", () => {
  it("1분 미만은 초만 말한다", () => {
    expect(convertSliderFormat(0)).toBe("0초");
    expect(convertSliderFormat(5)).toBe("5초");
    expect(convertSliderFormat(30)).toBe("30초");
    expect(convertSliderFormat(59)).toBe("59초");
  });

  it("1분 이상은 분과 초 사이를 띄운다", () => {
    expect(convertSliderFormat(60)).toBe("1분 0초");
    expect(convertSliderFormat(3305)).toBe("55분 5초");
    expect(convertSliderFormat(3329)).toBe("55분 29초");
    expect(convertSliderFormat(3599)).toBe("59분 59초");
  });

  it("어느 단위도 0을 채우지 않는다 — 맨 앞이든 뒤든", () => {
    expect(convertSliderFormat(3)).toBe("3초");
    expect(convertSliderFormat(69)).toBe("1분 9초");
    expect(convertSliderFormat(3720)).toBe("1시간 2분");
  });

  it("1시간 이상은 초를 버린다", () => {
    expect(convertSliderFormat(3600)).toBe("1시간 0분");
    expect(convertSliderFormat(6177)).toBe("1시간 42분");
    expect(convertSliderFormat(7325)).toBe("2시간 2분");
  });

  it("어느 분기도 끝에 공백을 남기지 않는다", () => {
    for (const time of [0, 30, 60, 3329, 3600, 6177]) {
      expect(convertSliderFormat(time)).toBe(convertSliderFormat(time).trim());
    }
  });

  it("소수점 초는 버린다", () => {
    expect(convertSliderFormat(29.9)).toBe("29초");
    expect(convertSliderFormat(3329.9)).toBe("55분 29초");
  });

  it("계측 주석 문장이 문서와 같다", () => {
    // clip-measure-bar의 조립: 길이 + `에서 ` + 구간
    const sentence = `${convertSliderFormat(3329)}에서 ${convertSliderFormat(30)}`;
    expect(sentence).toBe("55분 29초에서 30초");
  });
});
