import { describe, expect, it } from "vitest";
import {
  ClipListQuerySchema,
  ExploreQuerySchema,
  SavedListQuerySchema,
  VideoRequestSchema,
} from "../features/video/types/video";
import { YOUTUBE_MAX_UPLOAD_SEC } from "../lib/youtube";

const ID = "dQw4w9WgXcQ";
const base = { name: "테스트 클립", startAt: 10, endAt: 40 };

// ID 검사는 duration을 채워 넣고 본다 — 안 그러면 필수가 된 duration에서 먼저 걸려
// 무엇 때문에 실패했는지가 흐려진다. `base`는 duration 없이 둬서 `withoutDuration`이
// 이름 그대로 남는다.
const VALID_DURATION = 300;

const parse = (youtubeId: unknown) =>
  VideoRequestSchema.safeParse({
    ...base,
    youtubeId,
    duration: VALID_DURATION,
  });

/**
 * 클립은 "단일 영상의 start~end 구간"이다. 영상 하나를 못 가리키면
 * **구간이 가리킬 대상이 없으므로** 저장을 거부한다(2026-08-03 결정).
 *
 * 회귀 방지 — 이 블록의 존재 이유:
 * 거부 전엔 플레이리스트 페이지 주소가 `videoId: null`로 저장됐다. 플레이어가
 * `list`를 폴백으로 잡아 재생은 되므로 저장 직후엔 정상으로 보였지만, 저장된
 * 구간이 "지금 재생 중인 영상"에 붙어 나중에 다른 장면을 가리켰다.
 *
 * 요청은 주소가 아니라 11자 ID를 싣는다(2026-09-18). 주소 해석(어떤 주소가 영상
 * 하나를 가리키나)은 `extractYoutubeId`와 `youtube.test.ts`가 맡고, 여기선 추출에
 * 실패해 들어오는 값과 계약 위반만 막는다.
 */
describe("videoRequestSchema — youtubeId", () => {
  it("11자 ID는 통과한다", () => {
    expect(parse(ID).success).toBe(true);
  });

  it("빈 문자열은 거부한다 — 클라가 ID를 못 뽑으면 이 값이 온다", () => {
    const result = parse("");

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["youtubeId"]);
    }
  });

  it("null·누락도 거부한다", () => {
    expect(parse(null).success).toBe(false);
    expect(parse(undefined).success).toBe(false);
  });

  it("주소를 그대로 보내면 거부한다 — 계약은 ID다", () => {
    expect(parse(`https://www.youtube.com/watch?v=${ID}`).success).toBe(false);
  });

  it("길이·문자가 11자 ID 형식이 아니면 거부한다", () => {
    expect(parse(ID.slice(0, 10)).success).toBe(false);
    expect(parse(`${ID}x`).success).toBe(false);
    expect(parse("dQw4w9WgXc!").success).toBe(false);
  });
});

const withDuration = (duration: unknown) =>
  VideoRequestSchema.safeParse({ ...base, youtubeId: ID, duration });

const withoutDuration = () =>
  VideoRequestSchema.safeParse({ ...base, youtubeId: ID });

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
 * 2. **`null`도 `undefined`도 거부한다.** zod에서 「필수」와 「nullable」은 다른 축이라
 *    필수로 두는 것만으로는 `null`이 안 막힌다. 1의 우회가 **생략**이었으니,
 *    「못 읽었다」를 `null`로 바꿔 보내는 것이 그 우회의 다음 형태다. 두 축을 따로
 *    못 박아 둔다.
 * 3. **상한은 라이브 판별이다**(실측 2026-09-01). 라이브 스트림의 `duration`은
 *    영상 길이가 아니라 방송 시작 이후 경과 시간이라 계속 자란다. `Infinity`가
 *    아니라 **유한한 값**(실측 1,014,193초 = 281시간)이라 `Number.isFinite`로는
 *    안 걸러지고, 그대로 저장돼 `/explore`에 「281시간에서 16시간」이 그려졌다.
 */
describe("videoRequestSchema — duration", () => {
  it("없으면 거부한다 — 길이를 못 읽었다는 건 재생 가능한 영상이 아니라는 뜻이다", () => {
    expect(withoutDuration().success).toBe(false);
  });

  it("null도 거부한다 — 「필수」와 「nullable」은 다른 축이라 따로 막는다", () => {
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

describe("목록 쿼리 — title", () => {
  it("앞뒤 공백을 잘라서 받는다", () => {
    expect(SavedListQuerySchema.parse({ title: "  attack " }).title).toBe(
      "attack",
    );
  });

  it("공백뿐이면 검색 없음이다 — 빈 검색어로 전체가 걸러지지 않는다", () => {
    expect(SavedListQuerySchema.parse({ title: "   " }).title).toBeUndefined();
  });

  it("100자를 넘으면 검색 없음으로 떨어지고 던지지 않는다", () => {
    expect(
      SavedListQuerySchema.parse({ title: "a".repeat(101) }).title,
    ).toBeUndefined();
  });
});

describe("목록 쿼리 — sort", () => {
  it("모르는 값은 최신순으로 떨어진다", () => {
    expect(SavedListQuerySchema.parse({ sort: "hack" }).sort).toBe("latest");
  });
});

// 바깥에서 온 쿼리가 길이·크기 제한 없이 where·skip까지 가지 않게 한다(2026-11-26).
describe("목록 쿼리 — 크기 제한", () => {
  it("curatorId는 64자까지, 넘으면 필터 없이 떨어진다", () => {
    const ok = "a".repeat(64);
    expect(ExploreQuerySchema.parse({ curatorId: ok }).curatorId).toBe(ok);
    expect(
      ExploreQuerySchema.parse({ curatorId: "a".repeat(65) }).curatorId,
    ).toBeUndefined();
  });

  it("내 클립 page는 10000까지, 넘으면 1페이지로 떨어진다", () => {
    expect(ClipListQuerySchema.parse({ page: "10000" }).page).toBe(10000);
    expect(ClipListQuerySchema.parse({ page: "10001" }).page).toBe(1);
  });
});
