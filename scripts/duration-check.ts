/**
 * duration 쓰기 경로 검사 — **읽기 전용**.
 *
 * `tsc` 초록불이 이 필드에서 두 번 거짓이었다(`rules.md` R19). 그래서 완료 판정은
 * 컴파일이 아니라 **DB에 실제로 들어간 값**으로 한다. 이 스크립트가 그 판정이다.
 *
 * ⚠️ **DATABASE_URL은 프로덕션 Neon이다**(`seed-content.ts` 머리말). 여기서는
 *    `findMany`만 부르고 쓰기를 하지 않는다 — 고칠 일이 생기면 별도 스크립트로.
 *
 * 보는 것 셋:
 *  1. **채워졌나** — 새로 만든 클립의 duration이 null이 아닌지. 라이브·API 미준비는
 *     null이 정상이라 실패로 세지 않고 따로 센다.
 *  2. **앞뒤가 맞나** — `endAt <= duration`. 클립이 원본보다 길 수는 없다. 어기면
 *     계측 주석이 100%를 넘는 값을 자신 있게 그린다.
 *  3. **그래서 뭐가 그려지나** — ②b가 렌더할 문자열을 그대로 찍는다. 숫자가 맞아도
 *     화면에 이상하면 그건 여기서 보인다.
 *
 * 실행: npx tsx scripts/duration-check.ts
 *      npx tsx scripts/duration-check.ts --all   (시드 21개까지 전부)
 *
 * 종료 코드: 불일치(2번)가 있으면 1. null은 0 — 정상 경로다.
 */

export {};

// lib/db가 import 시점에 DATABASE_URL로 커넥션을 만든다 → env를 먼저 읽고 동적 import.
process.loadEnvFile();

const SEED_PREFIX = "seed-";

/** 초 → 「55분 29초」. 한 시간을 넘으면 시간까지 뗀다. */
function human(sec: number): string {
  const s = Math.round(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;

  if (h > 0) return `${h}시간 ${m}분 ${r}초`;
  if (m > 0) return `${m}분 ${r}초`;
  return `${r}초`;
}

function pad(s: string, n: number): string {
  // 한글은 두 칸으로 세야 자릿수가 맞는다
  const w = [...s].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e80 ? 2 : 1), 0);
  return s + " ".repeat(Math.max(0, n - w));
}

async function main() {
  const { default: client } = await import("../lib/db");

  const all = process.argv.includes("--all");

  const rows = await client.video.findMany({
    orderBy: { id: "desc" },
    select: {
      id: true,
      name: true,
      userId: true,
      startAt: true,
      endAt: true,
      duration: true,
      isPublic: true,
    },
  });

  const scoped = all ? rows : rows.filter((r) => !r.userId.startsWith(SEED_PREFIX));

  if (scoped.length === 0) {
    console.log(
      all ? "클립이 없다." : "시드가 아닌 클립이 없다. 전부 보려면 --all.",
    );
    return;
  }

  const filled: typeof scoped = [];
  const empty: typeof scoped = [];
  const broken: typeof scoped = [];

  for (const r of scoped) {
    if (r.duration === null) empty.push(r);
    else if (r.duration <= 0 || r.endAt > r.duration) broken.push(r);
    else filled.push(r);
  }

  console.log(
    `\n대상 ${scoped.length}행${all ? "(시드 포함)" : "(시드 제외)"} — ` +
      `채워짐 ${filled.length} · 비어 있음 ${empty.length} · 불일치 ${broken.length}\n`,
  );

  console.log(
    pad("id", 6) +
      pad("이름", 26) +
      pad("공개", 6) +
      pad("구간", 16) +
      pad("원본", 12) +
      pad("비율", 9) +
      "계측 주석 미리보기",
  );
  console.log("─".repeat(110));

  for (const r of scoped) {
    const span = r.endAt - r.startAt;
    const bad = r.duration !== null && (r.duration <= 0 || r.endAt > r.duration);

    const ratio =
      r.duration && r.duration > 0
        ? `${((span / r.duration) * 100).toFixed(2)}%`
        : "—";

    const preview =
      r.duration && r.duration > 0
        ? `${human(r.duration)}에서 ${human(span)}`
        : "(원본 길이 없음)";

    console.log(
      pad(String(r.id), 6) +
        pad([...r.name].slice(0, 11).join(""), 26) +
        pad(r.isPublic ? "공개" : "비공개", 6) +
        pad(`${r.startAt}–${r.endAt}`, 16) +
        pad(r.duration === null ? "null" : String(r.duration), 12) +
        pad(ratio, 9) +
        (bad ? "🔴 " : r.duration === null ? "⚪ " : "   ") +
        preview +
        (bad ? `  ← endAt(${r.endAt}) > duration(${r.duration})` : ""),
    );
  }

  console.log("");

  if (empty.length > 0) {
    console.log(
      `⚪ duration이 없는 ${empty.length}행 — 라이브·플레이어 미준비·이 필드 이전에 만든 클립이면 정상이다.\n` +
        `   공개(isPublic) 중에 섞여 있으면 피드에서 빈 주석이 된다: ` +
        `${empty.filter((r) => r.isPublic).length}행 공개 중.`,
    );
  }

  if (broken.length > 0) {
    console.log(
      `\n🔴 앞뒤가 안 맞는 ${broken.length}행 — 클립이 원본보다 길다. ` +
        `stale한 fullLeng이 실렸거나 endAt이 원본을 넘겼다.`,
    );
    process.exitCode = 1;
  } else {
    console.log("✅ endAt <= duration — 불일치 없음.");
  }
}

main()
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
