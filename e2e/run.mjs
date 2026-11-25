// E2E 진입점(`pnpm e2e`). 로컬 DB를 띄우고 마이그레이션한 뒤 Playwright를 돌린다.
//
// 순서를 Playwright 안(globalSetup·webServer)에서 맞추지 않는 이유: 둘의 실행 순서가
// 공식 문서에 정해져 있지 않다(2026-11-23 확인). 그래서 여기서 순서를 보장한다.
// 환경변수도 `webServer.env`가 아니라 여기서 process.env에 넣어 물려준다 — 문서에
// 명시된 건 「기본은 process.env를 물려받는다」뿐이다.
//
// 운영 DB 공유(R18) 때문에 E2E는 로컬 compose DB에만 쓴다 — docs/research.md 「E2E의 DB 경계」.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const compose = ["compose", "-f", "e2e/compose.yml"];

// 포트 5432·3100은 e2e/compose.yml·e2e/playwright.config.ts와 짝이다.
process.env.DATABASE_URL = "postgres://postgres:postgres@localhost:5432/snipcut_e2e";
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3100";
process.env.DISABLED_RATE_LIMIT = "1";

function run(cmd, args) {
  // Windows에서 pnpm은 .cmd라 셸을 거쳐야 실행된다.
  const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
  if (r.error) throw r.error;
  return r.status ?? 1;
}

let code = 1;
try {
  if (run("docker", [...compose, "up", "-d", "--wait"]) !== 0) throw new Error("로컬 DB 기동 실패");
  if (run("pnpm", ["exec", "prisma", "migrate", "deploy"]) !== 0) throw new Error("마이그레이션 실패");
  code = run("pnpm", ["exec", "playwright", "test", "-c", "e2e/playwright.config.ts", ...process.argv.slice(2)]);
} catch (e) {
  console.error(`[e2e] ${e.message}`);
} finally {
  run("docker", [...compose, "down"]);
}
process.exit(code);
