import { describe, expect, it } from "vitest";
import { VideoRequestSchema } from "../features/video/types/video";
import { YOUTUBE_MAX_UPLOAD_SEC } from "../lib/youtube";

const ID = "dQw4w9WgXcQ";
const base = { name: "테스트 클립", startAt: 10, endAt: 40 };

const parse = (videoUrl: string) =>
  VideoRequestSchema.safeParse({ ...base, videoUrl });

const VALID_URL = `https://www.youtube.com/watch?v=${ID}`;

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

const withDuration = (duration: unknown) =>
  VideoRequestSchema.safeParse({ ...base, videoUrl: VALID_URL, duration });

const withoutDuration = () =>
  VideoRequestSchema.safeParse({ ...base, videoUrl: VALID_URL });

/**
 * `duration`은 계측 주석(「55분 29초에서 30초」)의 **분모**다. 값이 없으면 주석이
 * 안 붙을 뿐이지만, **틀린 값이 들어가면 화면이 자신 있게 거짓말을 한다.**
 *
 * 회귀 방지 — 이 블록의 존재 이유 셋:
 *
 * 1. **저장이 duration 때문에 막히면 안 된다.** 원본 길이는 부가 정보고 클립이
 *    본질이다. 그래서 `optional`이고, 못 믿을 값은 **거부가 아니라 생략**으로
 *    처리한다(클라이언트가 키를 안 만든다).
 * 2. **`null`은 거부한다.** 응답 스키마(`VideoSchema`)는 같은 필드가 `nullable`인데
 *    요청은 `optional`이라 정반대다 — 의도된 비대칭이고, 방향이 다른 이유는
 *    「값 없음」의 표현이 두 방향에서 다르기 때문이다: 쓰기는 **키 삭제**(JSON이
 *    `undefined` 키를 떨군다), 읽기는 **컬럼 NULL**(Prisma가 키를 채워 null을 준다).
 *    한쪽을 `nullish`로 넓히면 이 구분이 사라지므로 잠가둔다.
 * 3. **상한은 라이브 판별이다**(실측 2026-09-01). 라이브 스트림의 `duration`은
 *    영상 길이가 아니라 방송 시작 이후 경과 시간이라 계속 자란다. `Infinity`가
 *    아니라 **유한한 값**(실측 1,014,193초 = 281시간)이라 `Number.isFinite`로는
 *    안 걸러지고, 그대로 저장돼 `/explore`에 「281시간에서 16시간」이 그려졌다.
 */
describe("videoRequestSchema — duration", () => {
  it("없어도 통과한다 — 라이브·플레이어 미준비에서 저장이 막히면 안 된다", () => {
    expect(withoutDuration().success).toBe(true);
  });

  it("null은 거부한다 — optional은 undefined만 받는다(응답의 nullable과 반대)", () => {
    expect(withDuration(null).success).toBe(false);
  });

  it("0과 음수는 거부한다 — 초기값 0이 그대로 실려오는 경로를 막는다", () => {
    expect(withDuration(0).success).toBe(false);
    expect(withDuration(-1).success).toBe(false);
  });

  it("소수는 거부한다 — 컬럼이 Int라 클라이언트가 반올림해서 보내야 한다", () => {
    expect(withDuration(6177.4).success).toBe(false);
  });

  it("유튜브 업로드 한도(12시간)까지는 통과한다", () => {
    expect(withDuration(YOUTUBE_MAX_UPLOAD_SEC).success).toBe(true);
    expect(withDuration(YOUTUBE_MAX_UPLOAD_SEC - 1).success).toBe(true);
  });

  it("한도를 넘으면 거부한다 — 라이브 스트림이 여기서 걸린다", () => {
    expect(withDuration(YOUTUBE_MAX_UPLOAD_SEC + 1).success).toBe(false);
    // 실측값: 2026-09-01에 실제로 저장됐던 라이브 클립(281시간 43분)
    expect(withDuration(1014193).success).toBe(false);
  });

  it("Infinity도 거부한다 — 상한 하나가 Number.isFinite까지 덮는다", () => {
    expect(withDuration(Infinity).success).toBe(false);
  });
});
