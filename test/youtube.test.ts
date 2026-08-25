import { describe, expect, it } from "vitest";
import { extractYoutubeId } from "../lib/youtube";

const ID = "dQw4w9WgXcQ"; // 11자 샘플 ID

describe("extractVideoId", () => {
  it("같은 영상의 다양한 URL 변형이 동일한 ID로 수렴한다", () => {
    const variants = [
      `https://www.youtube.com/watch?v=${ID}`,
      `https://youtube.com/watch?v=${ID}`,
      `https://m.youtube.com/watch?v=${ID}`,
      `https://music.youtube.com/watch?v=${ID}`,
      `https://youtu.be/${ID}`,
      `https://www.youtube.com/embed/${ID}`,
      `https://www.youtube.com/shorts/${ID}`,
      `https://www.youtube.com/live/${ID}`,
      `https://www.youtube.com/v/${ID}`,
      // 부가 파라미터(t · list · si)가 붙어도 동일하게
      `https://www.youtube.com/watch?v=${ID}&t=10s`,
      `https://www.youtube.com/watch?v=${ID}&list=PLxxxx&si=abcd`,
      `https://youtu.be/${ID}?t=42`,
      `https://youtu.be/${ID}?si=abcd1234`,
    ];

    for (const url of variants) {
      expect(extractYoutubeId(url), url).toBe(ID);
    }
  });

  it("프로토콜이 없는 URL도 처리한다", () => {
    expect(extractYoutubeId(`youtu.be/${ID}`)).toBe(ID);
    expect(extractYoutubeId(`www.youtube.com/watch?v=${ID}`)).toBe(ID);
  });

  it("순수 11자 ID는 그대로 반환한다", () => {
    expect(extractYoutubeId(ID)).toBe(ID);
  });

  it("YouTube가 아니거나 ID를 못 찾으면 null을 반환한다", () => {
    expect(extractYoutubeId("")).toBeNull();
    expect(extractYoutubeId("   ")).toBeNull();
    expect(extractYoutubeId("not a url")).toBeNull();
    expect(extractYoutubeId("https://vimeo.com/123456789")).toBeNull();
    expect(extractYoutubeId("https://www.youtube.com/")).toBeNull();
    expect(extractYoutubeId("https://www.youtube.com/watch?v=")).toBeNull();
    expect(
      extractYoutubeId("https://www.youtube.com/watch?v=tooShort"),
    ).toBeNull();
    expect(extractYoutubeId(`https://example.com/watch?v=${ID}`)).toBeNull();
  });

  /**
   * 플레이리스트 **페이지** 주소엔 영상 정보가 없다(`list`만 있고 `v`가 없음).
   * 파싱으로 개별 영상을 알아낼 방법이 없으므로 null이 맞다 — 이 null을 근거로
   * `videoRequestSchema`가 저장을 거부한다(`test/video-schema.test.ts`).
   *
   * 반대로 플레이리스트 **안에서 영상을 보다가** 복사한 주소는 `v`가 있으므로 통과해야 한다.
   */
  it("플레이리스트 페이지 주소는 null, 플레이리스트 안의 영상 주소는 통과한다", () => {
    expect(
      extractYoutubeId("https://www.youtube.com/playlist?list=PLabc123"),
    ).toBeNull();
    expect(
      extractYoutubeId("https://m.youtube.com/playlist?list=PLabc123"),
    ).toBeNull();

    expect(
      extractYoutubeId(`https://www.youtube.com/watch?v=${ID}&list=PLabc123`),
    ).toBe(ID);
    expect(
      extractYoutubeId(`https://www.youtube.com/watch?list=PLabc123&v=${ID}`),
    ).toBe(ID);
  });
});
