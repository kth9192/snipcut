import { describe, expect, it } from "vitest";
import { VideoRequestSchema } from "../features/video/types/video";

const ID = "dQw4w9WgXcQ";
const base = { name: "테스트 클립", startAt: 10, endAt: 40 };

const parse = (videoUrl: string) =>
  VideoRequestSchema.safeParse({ ...base, videoUrl });

/**
 * 클립은 "단일 영상의 start~end 구간"이다. `videoId`를 못 뽑는 주소는
 * **구간이 가리킬 대상이 없으므로** 저장을 거부한다(2026-08-03 결정).
 *
 * 회귀 방지 — 이 파일의 존재 이유:
 * 거부 전엔 플레이리스트 페이지 주소가 `videoId: null`로 저장됐다. 플레이어가
 * `list`를 폴백으로 잡아 재생은 되므로 저장 직후엔 정상으로 보였지만, 저장된
 * 구간이 "지금 재생 중인 영상"에 붙어 나중에 다른 장면을 가리켰다.
 */
describe("videoRequestSchema — videoUrl", () => {
  it("영상을 지정하는 유튜브 주소는 통과한다", () => {
    expect(parse(`https://www.youtube.com/watch?v=${ID}`).success).toBe(true);
    expect(parse(`https://youtu.be/${ID}`).success).toBe(true);
    expect(parse(`https://www.youtube.com/shorts/${ID}`).success).toBe(true);
  });

  it("플레이리스트 안의 영상 주소는 통과한다 (v가 있으므로)", () => {
    expect(
      parse(`https://www.youtube.com/watch?v=${ID}&list=PLabc123`).success,
    ).toBe(true);
  });

  it("플레이리스트 페이지 주소는 거부한다", () => {
    const result = parse("https://www.youtube.com/playlist?list=PLabc123");

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["videoUrl"]);
    }
  });

  it("유튜브가 아닌 주소도 거부한다", () => {
    expect(parse("https://vimeo.com/123456789").success).toBe(false);
    expect(parse("https://example.com/video").success).toBe(false);
  });

  it("URL 형식이 아니면 거부한다", () => {
    expect(parse("").success).toBe(false);
    expect(parse("not a url").success).toBe(false);
  });

  /** 빈 주소와 형식 오류는 안내 문구가 달라야 하므로 메시지가 갈리는지 확인한다 */
  it("빈 주소와 '영상 미지정'은 서로 다른 메시지를 낸다", () => {
    const empty = parse("");
    const playlist = parse("https://www.youtube.com/playlist?list=PLabc123");

    expect(empty.success).toBe(false);
    expect(playlist.success).toBe(false);
    if (!empty.success && !playlist.success) {
      expect(empty.error.issues[0].message).not.toBe(
        playlist.error.issues[0].message,
      );
    }
  });
});
