/**
 * 일회성 백필: 이미 저장된 클립 행의 youtubeId를 채운다.
 *
 * youtubeId 컬럼은 나중에 추가돼서, 그 전에 저장된 행은 videoUrl만 있고 youtubeId가 null이다.
 * 같은 영상이라도 youtu.be/X · watch?v=X&t=10s · shorts/X 가 전부 다른 문자열이라
 * videoUrl로는 "같은 영상"으로 묶이지 않는다. 각 행의 videoUrl에서 11자 영상 ID를 뽑아 넣어준다.
 *
 * 실행: pnpm dlx tsx scripts/backfill-youtube-id.ts
 * - youtubeId가 null인 행만 건드린다 → 몇 번 돌려도 결과가 같다.
 * - YouTube 영상 URL이 아닌 행(플레이리스트·채널 등)은 ID를 못 뽑으므로 건너뛰고 목록만 찍는다.
 */

// .env를 먼저 읽어야 한다 (이유는 아래 동적 import 주석)
process.loadEnvFile();

async function main() {
  // lib/db는 import되는 순간 process.env.DATABASE_URL로 커넥션을 만든다.
  // 정적 import는 위 loadEnvFile()보다 먼저 평가되므로 그 시점엔 env가 비어 있고,
  // 그러면 "undefined" 문자열로 연결을 시도해 원인 모를 에러가 난다. → 동적 import로 순서를 강제.
  const { default: client } = await import("../lib/db");
  const { extractYoutubeId } = await import("../lib/youtube");

  const rows = await client.video.findMany({
    where: { youtubeId: null },
    select: { id: true, videoUrl: true },
  });

  let updated = 0;
  const skipped: { id: number; videoUrl: string }[] = [];

  for (const row of rows) {
    const youtubeId = extractYoutubeId(row.videoUrl);
    if (!youtubeId) {
      skipped.push(row);
      continue;
    }
    await client.video.update({ where: { id: row.id }, data: { youtubeId } });
    updated++;
  }

  console.log(
    `백필 완료: ${rows.length}행 스캔 / ${updated}행 갱신 / ${skipped.length}행 건너뜀(ID 추출 실패)`,
  );
  if (skipped.length > 0) {
    console.log("건너뛴 행:", skipped);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
