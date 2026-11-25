import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * `@/` alias를 tsconfig(`paths: { "@/*": ["./*"] }`)와 맞춘다.
 *
 * 없으면 `@/`로 임포트하는 모듈을 **테스트에서 아예 불러올 수 없다**. 기존
 * 테스트(youtube·cron-help)가 통과했던 건 그 대상들이 앱 내부 모듈을 임포트하지
 * 않아 우연히 걸리지 않았을 뿐이다.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  // 기본 include는 *.spec.ts도 집어 가 e2e/(Playwright)까지 돌린다 — build의 pnpm test가 깨진다.
  test: {
    include: ["test/**/*.test.ts"],
  },
});
