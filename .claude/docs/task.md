# Task 실행 로그

> 완료 이력: `done.md` | 현재 계획: `plan.md` (Phase U)

---

## 진행 중: Phase U — 의존성 업그레이드 (승인 2026-06-17, 전부 포함)

각 단계 독립 커밋·검증.

### ✅ U-0. 마이너/패치 일괄 + 베이스라인 — 커밋 `c3a586f`
### ✅ U-1. zustand 4→5 — 커밋 `38da741`
### ✅ U-2. react-player 2→3 — 검증 완료, 커밋 진행

- player.tsx v3 재작성: `url`→`src`, ref=`HTMLVideoElement`.
- **핵심 교훈**: youtube-video-element의 `timeupdate`(YT `onVideoProgress` 의존)가 비신뢰적 → 이벤트 대신 **`currentTime` 직접 폴링(250ms)**으로 시작점 seek + 구간 반복 구현.
- 터널 테스트 위해 `next.config.ts`에 `allowedDevOrigins: ['*.trycloudflare.com']` 추가. → 메모 [[youtube-embed-localhost-botwall]]

### ✅ U-3. Prisma 5→7 스택 — 검증 완료, 커밋 진행

- prisma 7.8.0 스택 설치. `@prisma/adapter-neon` 7: `new PrismaNeon({ connectionString })`.
- `schema.prisma`: datasource `url`·`driverAdapters` preview 제거.
- `prisma.config.ts` 신규: `defineConfig({ datasource:{ url: env() } })` + Node 22 `process.loadEnvFile()` (v7는 .env 자동 로드 안 함).
- `prisma-client-js`가 v7에서도 `@prisma/client` 경로로 생성 → **import 경로 변경 불필요**.
- **DB 사전 드리프트 발견**: NeonDB가 리뉴얼 이전 옛 구조(better-auth 테이블 없음, User 정수 id+userId)였음 → 사용자 동의 후 **`db push --force-reset`** (Prisma 7 AI 안전장치: PRISMA_USER_CONSENT 환경변수 필요).
- A-0 컬럼(isPublic/videoId/인덱스)도 이 push로 DB 반영됨. **A-0 나머지(extractVideoId·백필·API·UI)는 추후.**
- 검증: 익명 로그인 + 클립 생성/조회 API 전부 200, 새 컬럼 SELECT 정상, P1010 없음.

### U-4. eslint 9→10
- [ ] 플러그인(react-hooks/compiler) eslint 10 peer 확인 → `pnpm add -D eslint@10` → `pnpm lint`

### U-5. react-spinners 0.13→0.17
- [ ] `pnpm add react-spinners@0.17` → 스피너 표시 확인
