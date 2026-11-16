/**
 * 시드 콘텐츠: 큐레이터와 공개 클립. 목록은 아래 `CURATORS`가 정본이다.
 *
 * 포트폴리오라 실사용 클립이 안 쌓여 `/explore`가 비고, 그러면 발견 통로가 증명되지
 * 않는다(`done.md` 「시드 콘텐츠」). 페이지네이션·IA·큐레이터 필터도 데이터가 없으면
 * 검증이 공허하게 통과한다(`rules.md` R15).
 *
 * **구간은 유튜브 히트맵에서 뽑았다** — watch 페이지의 `macroMarkersListEntity`에 있는
 * `MARKER_TYPE_HEATMAP` 마커 100개(`intensityScoreNormalized`)에서 30초 창의 합이 가장
 * 큰 구간을 골랐다. 즉 「사람들이 가장 많이 되돌려 본 30초」다. 자막(timedtext)은 서버
 * 요청에 본문을 안 주므로(200 + 0바이트) 쓸 수 없었다.
 *
 * ⚠️ `intensity`가 0.7 미만이면 되돌려 본 지점이 없다는 뜻이라 신호로 못 쓴다.
 *    구간을 아직 못 정했으면 `manualSegment: true`로 표시한다(실행 때마다 경고).
 *    영상을 보고 확정했으면 플래그 대신 그 클립 위에 이유를 주석으로 남긴다.
 *
 * ⚠️ **이 저장소의 DATABASE_URL은 프로덕션과 같은 Neon DB다.** 여기 넣으면 공개본
 *    `/explore`에 바로 나간다. DB 분리는 비용 때문에 하지 않기로 했다(2026-08-25).
 *
 * 실행:   npx tsx scripts/seed-content.ts
 * 되돌리기: npx tsx scripts/seed-content.ts --undo
 *
 * 멱등이다 — 계정은 `id`로 upsert, 클립은 `(userId, youtubeId)`로 찾아 갱신하고,
 * **목록에서 빠진 클립은 지운다**(prune). 즉 아래 `CURATORS`가 곧 DB 상태다.
 * 구간만 고쳐서 다시 돌리면 그 값만 반영된다.
 *
 * ⚠️ prune에는 가드가 있다 — 좋아요·북마크가 붙은 클립은 **지우지 않고 멈춘다.**
 *    2026-08-25 이전엔 삭제 경로가 아예 없어 「멱등」이 반쪽만 참이었다.
 */

// 이 파일을 **모듈**로 만든다. import/export가 하나도 없으면 TS가 전역 스크립트로 보고,
// scripts/ 안의 다른 파일과 `main` 선언이 충돌한다(TS2393). 런타임 동작은 안 바뀐다.
export {};

// .env를 먼저 읽어야 한다 — lib/db는 import 시점에 DATABASE_URL로 커넥션을 만든다.
// 정적 import는 이 호출보다 먼저 평가되므로 동적 import로 순서를 강제한다.
process.loadEnvFile();

/** 시드 계정 id 접두어. 되돌리기가 이 한 줄에 걸린다 — 실계정 id는 better-auth가 만든 랜덤이라 겹치지 않는다. */
const SEED_PREFIX = "seed-";

interface SeedClip {
  youtubeId: string;
  name: string;
  startAt: number;
  endAt: number;
  /** 히트맵 30초 창의 평균 강도(0~1). 기록용 — 0.7 미만은 신호가 없다는 뜻이다. */
  intensity: number;
  duration: number; // 원본 전체 길이(초). watch 페이지 lengthSeconds에서.
  /** 히트맵을 못 쓴 클립. 영상을 보고 구간을 손으로 정해야 한다. */
  manualSegment?: true;
}

interface SeedCurator {
  id: string;
  name: string;
  description: string;
  clips: SeedClip[];
}

const CURATORS: SeedCurator[] = [
  {
    id: `${SEED_PREFIX}words`,
    name: "말의순간",
    description: "강연에서 사람들이 가장 많이 되돌려 본 대목만 모읍니다.",
    clips: [
      {
        youtubeId: "Ks-_Mh1QhMc",
        name: "에이미 커디 · 바디랭귀지",
        startAt: 88,
        endAt: 114,
        intensity: 0.812,
        duration: 1263,
      },
      {
        youtubeId: "H14bBuluwB8",
        name: "앤절라 더크워스 · 그릿",
        startAt: 298,
        endAt: 328,
        intensity: 0.806,
        duration: 373,
      },
      {
        youtubeId: "iCvmsMzlF7o",
        name: "브레네 브라운 · 취약성의 힘",
        startAt: 550,
        endAt: 575,
        intensity: 0.985,
        duration: 1250,
      },
      {
        youtubeId: "qp0HIF3SfI4",
        name: "사이먼 시넥 · 왜에서 시작하라",
        startAt: 245,
        endAt: 279,
        intensity: 0.876,
        duration: 1115,
      },
    ],
  },
  {
    id: `${SEED_PREFIX}movie`,
    name: "snip movie",
    description: "영화에서 가장 많이 되감긴 30초.",
    clips: [
      {
        youtubeId: "YoHD9XEInc0",
        name: "인셉션 예고편",
        startAt: 88,
        endAt: 118,
        intensity: 0.931,
        duration: 143,
      },
      {
        youtubeId: "TcMBFSGVi1c",
        name: "어벤져스: 엔드게임 예고편",
        startAt: 91,
        endAt: 121,
        intensity: 0.79,
        duration: 146,
      },
      {
        youtubeId: "6ZfuNTqbHE8",
        name: "어벤져스: 인피니티 워 예고편",
        startAt: 94,
        endAt: 125,
        intensity: 0.829,
        duration: 144,
      },
      {
        youtubeId: "P3uI5sLosKU",
        name: "스파이더맨: 브랜드 뉴 데이 예고편",
        startAt: 120,
        endAt: 150,
        intensity: 0.738,
        duration: 157,
      },
      // 인터스텔라 **예고편**은 최고점이 0:00이라 신호가 없었다(0.337). 같은 영화의 Paramount
      // 공식 **명장면 클립**으로 바꾸니 0.824가 나왔다 — 문제는 영화가 아니라 포맷이었다.
      // 큐레이터 설명을 「예고편에서」→「영화에서」로 넓힌 게 이 한 줄 때문이다.
      {
        youtubeId: "v2H1s9gj5DA",
        name: "인터스텔라 도킹 장면",
        startAt: 231,
        endAt: 261,
        intensity: 0.824,
        duration: 428,
      },
    ],
  },
  {
    id: `${SEED_PREFIX}coding`,
    name: "코딩봇",
    description: "개발 컨퍼런스 발표 중 되돌려 본 구간만.",
    clips: [
      {
        youtubeId: "8aGhZQkoFbQ",
        name: "필립 로버츠 · 이벤트 루프",
        startAt: 1016,
        endAt: 1048,
        intensity: 0.978,
        duration: 1612,
      },
      {
        youtubeId: "cCOL7MC4Pl0",
        name: "제이크 아치볼드 · 이벤트 루프",
        startAt: 1605,
        endAt: 1626,
        intensity: 1,
        duration: 2112,
      },
      {
        youtubeId: "Fy0aCDmgnxg",
        name: "Juice it or lose it",
        startAt: 131,
        endAt: 159,
        intensity: 0.808,
        duration: 938,
      },
      {
        youtubeId: "wXLf18DsV-I",
        name: "라이언 플로렌스 · 훅으로 90% 걷어내기",
        startAt: 1230,
        endAt: 1251,
        intensity: 1,
        duration: 2016,
      },
      {
        youtubeId: "V-QO-KO90iQ",
        name: "소피 알퍼트 · React의 오늘과 내일",
        startAt: 2660,
        endAt: 2695,
        intensity: 1,
        duration: 3500,
      },
    ],
  },
  {
    id: `${SEED_PREFIX}docu`,
    name: "다큐hq",
    description: "긴 다큐에서 건져낸 순간들.",
    clips: [
      {
        youtubeId: "ZSt9tm3RoUU",
        name: "1분 안의 우리 이야기",
        startAt: 48,
        endAt: 78,
        intensity: 0.835,
        duration: 97,
      },
      // 「페루, 8K HDR」이 있던 자리. 풍경은 되감지 않아 히트맵이 평평했다(0.123).
      // 나레이션 있는 지식 다큐로 바꾸니 만점이 나왔고, 큐레이터 성격(「긴 다큐에서
      // 건져낸 순간들」)에도 이쪽이 맞는다. 시드 최초의 국내 채널이기도 하다.
      {
        youtubeId: "NYZIAo7SLJ4",
        name: "EBS · 김상욱이 풀어주는 양자역학",
        startAt: 999,
        endAt: 1029,
        intensity: 1,
        duration: 3329,
      },
      {
        youtubeId: "dl0-TveDDGA",
        name: "쿠르츠게작트 · 우리 마음은 생각보다 이상하다",
        startAt: 356,
        endAt: 386,
        intensity: 0.879,
        duration: 742,
      },
      {
        youtubeId: "PqtggjVAi8M",
        name: "쿠르츠게작트 · 기억은 뇌 어디에 저장되나",
        startAt: 59,
        endAt: 92,
        intensity: 0.851,
        duration: 836,
      },
      {
        youtubeId: "Cyl3X88KEgg",
        name: "쿠르츠게작트 · 태양계를 벗어날 수 없는 이유",
        startAt: 136,
        endAt: 170,
        intensity: 0.838,
        duration: 848,
      },
      {
        youtubeId: "tL9Lw250spc",
        name: "베리타시움 · 포유류의 10억 번 심장박동",
        startAt: 1109,
        endAt: 1130,
        intensity: 1,
        duration: 2132,
      },
      {
        youtubeId: "GK2pZ_oVU1o",
        name: "베리타시움 · 전기공학에서 가장 무서운 그래프",
        startAt: 1192,
        endAt: 1216,
        intensity: 1,
        duration: 2384,
      },
    ],
  },
  {
    id: `${SEED_PREFIX}kpop`,
    name: "킬링파트",
    description: "뮤비에서 딱 한 구간만.",
    clips: [
      // 히트맵 신호가 약하다(0.587) — 한 장면을 되감는 곡이 아니라 끝까지 듣는 곡이다.
      // 공식 MV가 이것 하나라 교체 대상이 없다. 히트맵 최대 창은 43~73이지만 사용자가
      // 영상을 보고 55~88로 정했다(2026-09-24, 구간 평균 0.506). intensity는 최대 창 값이다.
      {
        youtubeId: "Q3K0TOvTOno",
        name: "뉴진스 · How Sweet",
        startAt: 55,
        endAt: 88,
        intensity: 0.587,
        duration: 243,
      },
      {
        youtubeId: "9XttLI0oH0I",
        name: "리센느 · LOVE ATTACK",
        startAt: 36,
        endAt: 66,
        intensity: 0.768,
        duration: 197,
      },
      {
        youtubeId: "-q_S27LbNKU",
        name: "에이티즈 · BAD",
        startAt: 159,
        endAt: 189,
        intensity: 0.761,
        duration: 225,
      },
      {
        youtubeId: "83C3TZ4Zm_o",
        name: "에스파 · LEMONADE",
        startAt: 78,
        endAt: 108,
        intensity: 0.821,
        duration: 191,
      },
    ],
  },
];

// 둘러보기 최신순이 큐레이터별로 뭉치지 않게 시드 날짜를 퍼뜨린다. 한 번에 넣어
// createAt이 몇 개의 시각에 몰리고, 동률이면 id(=큐레이터 순서)로 정렬돼서다.
// 큐레이터마다 자기 클립을 (k + 0.5) / n 위치에 고르게 놓고 그 순서로 날짜를 준다 —
// 라운드로빈은 클립 수가 다르면 끝에 같은 큐레이터가 붙는다. 결정적이라 멱등이다.
// 범위는 시드를 처음 넣은 날부터 — 그보다 이르면 「그때부터 있었다」가 거짓이 된다.
const SPREAD_FROM = Date.UTC(2026, 7, 25);
const SPREAD_TO = Date.UTC(2026, 8, 24);

function spreadCurator(curators: SeedCurator[]): Map<string, Date> {
  const order = curators
    .flatMap((curator, ci) =>
      curator.clips.map((clip, k) => ({
        key: `${curator.id}:${clip.youtubeId}`,
        pos: (k + 0.5) / curator.clips.length,
        ci,
      })),
    )
    .sort((pre, post) => post.pos - pre.pos || pre.ci - post.ci);
  const step = (SPREAD_TO - SPREAD_FROM) / Math.max(order.length - 1, 1);

  return new Map(order.map((o, i) => [o.key, new Date(SPREAD_TO - i * step)]));
}

async function main() {
  const { default: client } = await import("../lib/db");

  if (process.argv.includes("--undo")) {
    // Video.user 가 onDelete: Cascade 라 계정만 지우면 클립이 따라간다.
    const { count } = await client.user.deleteMany({
      where: { id: { startsWith: SEED_PREFIX } },
    });
    console.log(`시드 계정 ${count}개 삭제(클립은 cascade로 함께 삭제).`);
    return;
  }

  let created = 0;
  let updated = 0;
  let deleted = 0;

  /**
   * 목록에서 빠진 시드 클립을 지운다.
   *
   * 이게 없으면 「목록이 곧 상태」가 아니다 — 추가·갱신만 멱등이고 삭제가 안 돼서,
   * 클립을 갈아끼우면 옛것이 `/explore`에 그대로 남는다(2026-08-25에 실제로 겪었다).
   *
   * ⚠️ **파괴적이고 대상이 프로덕션이다**(R18). 그래서 지우지 않고 멈추는 가드를 둔다 —
   *    좋아요·북마크가 붙은 클립은 사람이 판단할 몫이지 스크립트가 조용히 없앨 게 아니다.
   */
  const prune = async (curator: SeedCurator) => {
    const keep = curator.clips.map((c) => c.youtubeId);
    const orphans = await client.video.findMany({
      // `youtubeId`가 nullable이라 `notIn`만 쓰면 null인 행이 안 걸려 조용히 남는다.
      where: {
        userId: curator.id,
        OR: [{ youtubeId: { notIn: keep } }, { youtubeId: null }],
      },
      select: {
        id: true,
        name: true,
        youtubeId: true,
        _count: { select: { likes: true, bookmarks: true } },
      },
    });
    if (orphans.length === 0) return;

    const held = orphans.filter((o) => o._count.likes || o._count.bookmarks);
    if (held.length > 0) {
      console.error(
        `\n⛔ ${curator.name}: 지우려는 클립에 사용자 반응이 있다.`,
      );
      for (const h of held) {
        console.error(
          `   - ${h.name} (${h.youtubeId}) 좋아요 ${h._count.likes} · 북마크 ${h._count.bookmarks}`,
        );
      }
      throw new Error(
        "반응이 붙은 시드 클립은 자동으로 지우지 않는다 — 손으로 판단할 것.",
      );
    }

    const { count } = await client.video.deleteMany({
      where: { id: { in: orphans.map((o) => o.id) } },
    });
    for (const o of orphans)
      console.log(`  삭제: ${curator.name} / ${o.name} (${o.youtubeId})`);
    deleted += count;
  };

  const createAt = spreadCurator(CURATORS);

  for (const curator of CURATORS) {
    await client.user.upsert({
      where: { id: curator.id },
      update: { name: curator.name, description: curator.description },
      // ⚠️ isAnonymous: false 가 필수다 — 익명이면 TTL 정리에 걸린다(`app/api/cron/cleanup/route.ts`).
      create: {
        id: curator.id,
        name: curator.name,
        description: curator.description,
        emailVerified: false,
        isAnonymous: false,
      },
    });

    for (const clip of curator.clips) {
      const data = {
        name: clip.name,
        startAt: clip.startAt,
        endAt: clip.endAt,
        videoUrl: `https://www.youtube.com/watch?v=${clip.youtubeId}`,
        youtubeId: clip.youtubeId,
        isPublic: true,
        duration: clip.duration,
        createAt: createAt.get(`${curator.id}:${clip.youtubeId}`),
      };

      // (userId, youtubeId)에 유니크 제약이 없으므로 upsert 대신 찾아서 가른다.
      const existing = await client.video.findFirst({
        where: { userId: curator.id, youtubeId: clip.youtubeId },
        select: { id: true },
      });

      if (existing) {
        await client.video.update({ where: { id: existing.id }, data });
        updated++;
      } else {
        await client.video.create({
          data: { ...data, user: { connect: { id: curator.id } } },
        });
        created++;
      }
    }

    // 넣고 나서 지운다 — 순서가 반대면 갈아끼우는 중간에 큐레이터가 빈 화면이 된다.
    await prune(curator);
  }

  const manual = CURATORS.flatMap((c) =>
    c.clips
      .filter((v) => v.manualSegment)
      .map((v) => `${c.name} / ${v.name} (강도 ${v.intensity})`),
  );

  const total = CURATORS.reduce((a, c) => a + c.clips.length, 0);
  console.log(
    `큐레이터 ${CURATORS.length}명 · 클립 신규 ${created} · 갱신 ${updated} · 삭제 ${deleted} → 총 ${total}개`,
  );
  if (manual.length > 0) {
    console.log(
      `\n⚠️ 히트맵 신호가 약해 구간을 손으로 정해야 하는 클립 ${manual.length}건:`,
    );
    for (const m of manual) console.log(`   - ${m}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
