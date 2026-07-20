import { describe, expect, it } from "vitest";
import { extractVideoId } from "../lib/youtube";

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
      expect(extractVideoId(url), url).toBe(ID);
    }
  });

  it("프로토콜이 없는 URL도 처리한다", () => {
    expect(extractVideoId(`youtu.be/${ID}`)).toBe(ID);
    expect(extractVideoId(`www.youtube.com/watch?v=${ID}`)).toBe(ID);
  });

  it("순수 11자 ID는 그대로 반환한다", () => {
    expect(extractVideoId(ID)).toBe(ID);
  });

  it("YouTube가 아니거나 ID를 못 찾으면 null을 반환한다", () => {
    expect(extractVideoId("")).toBeNull();
    expect(extractVideoId("   ")).toBeNull();
    expect(extractVideoId("not a url")).toBeNull();
    expect(extractVideoId("https://vimeo.com/123456789")).toBeNull();
    expect(extractVideoId("https://www.youtube.com/")).toBeNull();
    expect(extractVideoId("https://www.youtube.com/watch?v=")).toBeNull();
    expect(
      extractVideoId("https://www.youtube.com/watch?v=tooShort"),
    ).toBeNull();
    expect(extractVideoId(`https://example.com/watch?v=${ID}`)).toBeNull();
  });
});
