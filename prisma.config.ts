import { defineConfig, env } from "prisma/config";

// Prisma 7 CLI는 .env를 자동 로드하지 않으므로 직접 로드 (Node 22+ 내장).
// 런타임(Next.js)은 .env를 자체 로드하므로 이 파일은 CLI 전용이다.
try {
  process.loadEnvFile(".env");
} catch {
  // .env가 없거나 이미 로드된 경우 무시
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: env("DATABASE_URL"),
  },
});
