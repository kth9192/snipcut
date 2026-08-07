/**
 * A-0b 일회성 백필: 기존 Video 행의 videoUrl → canonical youtubeId 채움.
 *
 * 실행: pnpm dlx tsx scripts/backfill-youtube-id.ts
 * - youtubeId가 null인 행만 대상(재실행해도 안전).
 * - 정규화 실패(YouTube URL 아님 등)한 행은 건너뛰고 카운트만 출력.
 */

// lib/db가 import 시점에 process.env.DATABASE_URL을 읽으므로 먼저 .env 로드
process.loadEnvFile();

async function main() {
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
