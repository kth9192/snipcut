import { defineConfig, devices } from "@playwright/test";

// 운영 DB 차단. `pnpm e2e`(e2e/run.mjs)를 거치지 않고 `playwright test`를 직접 돌리면
// DATABASE_URL이 비어 Next가 .env.local의 운영 주소를 읽는다(2026-11-20 실측).
// 허용 호스트는 lib/db.ts의 로컬 분기와 같다.
const dbUrl = process.env.DATABASE_URL ?? "";
const dbHost = URL.canParse(dbUrl) ? new URL(dbUrl).hostname : null;
if (dbHost !== "localhost" && dbHost !== "127.0.0.1") {
  throw new Error(`E2E는 로컬 DB에만 쓴다 — pnpm e2e로 실행한다 (DATABASE_URL host: ${dbHost})`);
}

const baseURL = "http://localhost:3100";

export default defineConfig({
  testDir: ".",
  testMatch: "**/*.spec.ts",
  // 기본값은 저장소 루트의 test-results다(2026-11-23 관측). .gitignore와 맞춰 e2e/ 안에 둔다.
  outputDir: "test-results",
  workers: 1,
  retries: 0,
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // 헤드리스의 자동재생 제한으로 반복 재생(S3)이 흔들리지 않게 한다.
        launchOptions: { args: ["--autoplay-policy=no-user-gesture-required"] },
      },
    },
  ],
  webServer: {
    // dev(8080)와 부딪히지 않고 배포본과 같은 모드로 본다. .next/dev는 dev 전용이다.
    command: "pnpm exec next build && pnpm exec next start -p 3100",
    cwd: "..",
    url: baseURL,
    // 이미 떠 있는 서버(운영 DB를 볼 수 있다)를 재사용하지 않고 실패한다.
    reuseExistingServer: false,
    timeout: 240_000,
  },
});
