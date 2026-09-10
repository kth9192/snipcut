import { describe, expect, it } from "vitest";
import { VideoRequestSchema } from "../features/video/types/video";
import { YOUTUBE_MAX_UPLOAD_SEC } from "../lib/youtube";

const ID = "dQw4w9WgXcQ";
const base = { name: "테스트 클립", startAt: 10, endAt: 40 };

// URL 검사는 duration을 채워 넣고 본다 — 안 그러면 필수가 된 duration에서 먼저 걸려
// 무엇 때문에 실패했는지가 흐려진다. `base`는 duration 없이 둬서 `withoutDuration`이
// 이름 그대로 남는다.
const VALID_DURATION = 300;

const parse = (videoUrl: string) =>
  VideoRequestSchema.safeParse({ ...base, videoUrl, duration: VALID_DURATION });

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
 * 1. **필수다(2026-09-09 결정, 뒤집혔다).** 예전엔 「저장이 duration 때문에 막히면
 *    안 된다」였고 못 믿을 값은 **거부가 아니라 생략**으로 처리했다. 그 처리가 아래
 *    3의 상한을 **우회시켰다** — 값만 빠지고 클립은 저장돼서, 상한이 라이브를
 *    「판별」은 해도 「배제」는 못 했다. 지금은 길이를 못 읽었다는 것을 **재생 가능한
 *    영상이 아니라는 신호**로 읽는다. 라이브·비공개·삭제·API 미준비가 이 하나로
 *    같이 닫히고, 그래서 라이브를 따로 감지하는 코드가 없다.
 * 2. **`null`도 `undefined`도 거부한다.** 응답 스키마(`VideoSchema`)는 같은 필드가
 *    여전히 `nullable`이라 방향이 반대다 — 컬럼이 아직 nullable이고 필수화 이전에
 *    쌓일 수 있었던 행을 읽어야 하기 때문이다. 컬럼을 NOT NULL로 좁히고 나면 응답
 *    쪽도 같이 좁힐 수 있다.
 * 3. **상한은 라이브 판별이다**(실측 2026-09-01). 라이브 스트림의 `duration`은
 *    영상 길이가 아니라 방송 시작 이후 경과 시간이라 계속 자란다. `Infinity`가
 *    아니라 **유한한 값**(실측 1,014,193초 = 281시간)이라 `Number.isFinite`로는
 *    안 걸러지고, 그대로 저장돼 `/explore`에 「281시간에서 16시간」이 그려졌다.
 */
describe("videoRequestSchema — duration", () => {
  it("없으면 거부한다 — 길이를 못 읽었다는 건 재생 가능한 영상이 아니라는 뜻이다", () => {
    expect(withoutDuration().success).toBe(false);
  });

  it("null도 거부한다 — 필수라 undefined와 같이 막힌다(응답의 nullable과 반대)", () => {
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
