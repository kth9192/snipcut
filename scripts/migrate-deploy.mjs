#!/usr/bin/env node
// 빌드의 마이그레이션 단계 — Production 빌드에서만 `prisma migrate deploy`를 돌린다.
//
// 왜: 로컬·Preview·운영이 같은 Neon DB를 쓴다(`rules.md` R18). `build`에 마이그레이션이
// 그냥 박혀 있으면 Preview 빌드와 로컬 `pnpm build`도 운영 스키마를 바꾼다. 2026-11-16에
// 빌드 두 개가 겹쳐 advisory lock을 다투다 `P1002`로 배포가 실패했다(`docs/plan.md`).
//
// ⚠️ `.env`를 읽지 않는다. 로컬 `.env`는 `vercel env pull` 산출물이라
// `VERCEL_ENV="production"`이 들어 있다 — 읽는 순간 로컬 빌드가 운영 DB에 마이그레이션을
// 건다. 실행 환경에 실제로 설정된 값(Vercel 빌드 머신이 넣어주는 값)만 본다.
//
// 계약: Production이면 `prisma migrate deploy`의 종료 코드를 그대로 돌려준다(실패하면
// 빌드도 실패해야 한다). 그 밖에는 건너뛰었다고 출력하고 0으로 끝낸다.

import { spawnSync } from "node:child_process";

const env = process.env.VERCEL_ENV;

if (env !== "production") {
  console.log(
    `[migrate-deploy] 건너뜀 — VERCEL_ENV=${env ?? "(없음)"}. 마이그레이션은 Production 빌드에서만 돈다.`,
  );
  process.exit(0);
}

console.log("[migrate-deploy] VERCEL_ENV=production — prisma migrate deploy 실행");

// Windows 로컬에서는 `prisma`가 `.cmd`라 셸을 거쳐야 실행된다. 여기까지 오는 건 사실상
// Vercel(리눅스)뿐이지만, 같은 스크립트가 어디서든 같은 결과를 내게 둔다.
const result = spawnSync("prisma", ["migrate", "deploy"], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

if (result.error) {
  console.error(`[migrate-deploy] 실행 실패: ${result.error.message}`);
  process.exit(1);
}

process.exit(result.status ?? 1);
