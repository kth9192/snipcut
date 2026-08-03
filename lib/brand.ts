/**
 * 브랜드 카피 단일 소스.
 *
 * `Snipcut`은 소프트웨어 맥락에서 `snip`이 Windows Snipping Tool 때문에
 * **화면 캡처**로 먼저 읽힌다(실제로 같은 이름의 스크린샷 도구가 존재한다).
 * 그래서 이름은 혼자 두지 않고 `DESCRIPTOR`를 항상 옆에 붙여 카테고리를 못박는다.
 *
 * - `DESCRIPTOR` — 워드마크에 붙는 짧은 카테고리 표시. 썸네일 크기에서도 읽혀야 하므로 짧게 유지
 * - `DESCRIPTION` — 문장형 설명. meta description 전용
 */
export const BRAND_NAME = "Snipcut";
export const BRAND_DESCRIPTOR = "유튜브에서 좋아하는 구간만";
export const BRAND_DESCRIPTION =
  "유튜브 영상의 구간을 잘라 저장하고 공유하는 클립 도구";
