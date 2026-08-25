/**
 * 시드 콘텐츠: 큐레이터 4명 + 공개 클립 14개.
 *
 * 포트폴리오라 실사용 클립이 안 쌓여 `/explore`가 비고, 그러면 발견 통로가 증명되지
 * 않는다(`plan.md` 「시드 콘텐츠」). 페이지네이션·IA·큐레이터 필터도 데이터가 없으면
 * 검증이 공허하게 통과한다(`rules.md` R15).
 *
 * **구간은 유튜브 히트맵에서 뽑았다** — watch 페이지의 `macroMarkersListEntity`에 있는
 * `MARKER_TYPE_HEATMAP` 마커 100개(`intensityScoreNormalized`)에서 30초 창의 합이 가장
 * 큰 구간을 골랐다. 즉 「사람들이 가장 많이 되돌려 본 30초」다. 자막(timedtext)은 서버
 * 요청에 본문을 안 주므로(200 + 0바이트) 쓸 수 없었다.
 *
 * ⚠️ `intensity`가 0.7 미만이면 되돌려 본 지점이 없다는 뜻이라 신호로 못 쓴다.
 *    해당 클립은 `manualSegment: true`로 표시했고, 영상을 보고 손으로 고쳐야 한다.
 *
 * ⚠️ **이 저장소의 DATABASE_URL은 프로덕션과 같은 Neon DB다.** 여기 넣으면 공개본
 *    `/explore`에 바로 나간다. DB 분리는 비용 때문에 하지 않기로 했다(2026-08-25).
 *
 * 실행:   npx tsx scripts/seed-content.ts
 * 되돌리기: npx tsx scripts/seed-content.ts --undo
 *
 * 멱등이다 — 계정은 `id`로 upsert, 클립은 `(userId, youtubeId)`로 찾아 갱신한다.
 * 구간만 고쳐서 다시 돌리면 그 값만 반영된다.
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
      { youtubeId: "Ks-_Mh1QhMc", name: "에이미 커디 · 바디랭귀지", startAt: 88, endAt: 114, intensity: 0.812 },
      { youtubeId: "H14bBuluwB8", name: "앤절라 더크워스 · 그릿", startAt: 298, endAt: 328, intensity: 0.806 },
      { youtubeId: "iCvmsMzlF7o", name: "브레네 브라운 · 취약성의 힘", startAt: 550, endAt: 575, intensity: 0.985 },
      { youtubeId: "qp0HIF3SfI4", name: "사이먼 시넥 · 왜에서 시작하라", startAt: 245, endAt: 279, intensity: 0.876 },
    ],
  },
  {
    id: `${SEED_PREFIX}movie`,
    name: "snip movie",
    description: "예고편에서 가장 많이 되감긴 30초.",
    clips: [
      { youtubeId: "YoHD9XEInc0", name: "인셉션 예고편", startAt: 88, endAt: 118, intensity: 0.931 },
      { youtubeId: "TcMBFSGVi1c", name: "어벤져스: 엔드게임 예고편", startAt: 91, endAt: 121, intensity: 0.79 },
      { youtubeId: "6ZfuNTqbHE8", name: "어벤져스: 인피니티 워 예고편", startAt: 94, endAt: 125, intensity: 0.829 },
      { youtubeId: "P3uI5sLosKU", name: "스파이더맨: 브랜드 뉴 데이 예고편", startAt: 120, endAt: 150, intensity: 0.738 },
      // 히트맵 최고점이 0:00이라 신호가 약하다(0.337). 창 자체는 중반을 가리켜 그대로 뒀다.
      { youtubeId: "zSWdZVtXT7E", name: "인터스텔라 예고편", startAt: 91, endAt: 121, intensity: 0.337, manualSegment: true },
    ],
  },
  {
    id: `${SEED_PREFIX}coding`,
    name: "코딩봇",
    description: "개발 컨퍼런스 발표 중 되돌려 본 구간만.",
    clips: [
      { youtubeId: "8aGhZQkoFbQ", name: "필립 로버츠 · 이벤트 루프", startAt: 1016, endAt: 1048, intensity: 0.978 },
      { youtubeId: "cCOL7MC4Pl0", name: "제이크 아치볼드 · 이벤트 루프", startAt: 1605, endAt: 1626, intensity: 1 },
      { youtubeId: "Fy0aCDmgnxg", name: "Juice it or lose it", startAt: 131, endAt: 159, intensity: 0.808 },
      { youtubeId: "wXLf18DsV-I", name: "라이언 플로렌스 · 훅으로 90% 걷어내기", startAt: 1230, endAt: 1251, intensity: 1 },
      { youtubeId: "V-QO-KO90iQ", name: "소피 알퍼트 · React의 오늘과 내일", startAt: 2660, endAt: 2695, intensity: 1 },
    ],
  },
  {
    id: `${SEED_PREFIX}docu`,
    name: "다큐hq",
    description: "긴 다큐에서 건져낸 순간들.",
    clips: [
      { youtubeId: "ZSt9tm3RoUU", name: "1분 안의 우리 이야기", startAt: 48, endAt: 78, intensity: 0.835 },
      // 히트맵이 도입부만 가리키고(0.323) 그 뒤는 0.12로 평평하다 — 신호가 없어 임의로 잡았다.
      { youtubeId: "1La4QzGeaaQ", name: "페루, 8K HDR", startAt: 30, endAt: 60, intensity: 0.123, manualSegment: true },
      { youtubeId: "dl0-TveDDGA", name: "쿠르츠게작트 · 우리 마음은 생각보다 이상하다", startAt: 356, endAt: 386, intensity: 0.879 },
      { youtubeId: "PqtggjVAi8M", name: "쿠르츠게작트 · 기억은 뇌 어디에 저장되나", startAt: 59, endAt: 92, intensity: 0.851 },
      { youtubeId: "Cyl3X88KEgg", name: "쿠르츠게작트 · 태양계를 벗어날 수 없는 이유", startAt: 136, endAt: 170, intensity: 0.838 },
      { youtubeId: "tL9Lw250spc", name: "베리타시움 · 포유류의 10억 번 심장박동", startAt: 1109, endAt: 1130, intensity: 1 },
      { youtubeId: "GK2pZ_oVU1o", name: "베리타시움 · 전기공학에서 가장 무서운 그래프", startAt: 1192, endAt: 1216, intensity: 1 },
    ],
  },
];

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

  for (const curator of CURATORS) {
    await client.user.upsert({
      where: { id: curator.id },
      update: { name: curator.name, description: curator.description },
      // ⚠️ isAnonymous: false 가 필수다 — 익명이면 TTL 정리에 걸린다(`plan.md` 「시드 콘텐츠」).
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
  }

  const manual = CURATORS.flatMap((c) =>
    c.clips.filter((v) => v.manualSegment).map((v) => `${c.name} / ${v.name} (강도 ${v.intensity})`),
  );

  console.log(`큐레이터 ${CURATORS.length}명 · 클립 신규 ${created} · 갱신 ${updated}`);
  if (manual.length > 0) {
    console.log(`\n⚠️ 히트맵 신호가 약해 구간을 손으로 정해야 하는 클립 ${manual.length}건:`);
    for (const m of manual) console.log(`   - ${m}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
