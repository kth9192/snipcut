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

### U-3. Prisma 5→7 스택
- [ ] (진입 전) adapter-neon@7 생성자 · better-auth↔Prisma7 호환 · client import 경로 확인
- [ ] `pnpm add prisma@7 @prisma/client@7 @prisma/adapter-neon@7 @neondatabase/serverless@1`
- [ ] `prisma.config.ts` 신규 (datasource url 이전), schema `url`/`driverAdapters` 정리
- [ ] `lib/db.ts` 어댑터 생성 API 갱신
- [ ] 검증: `prisma validate` + `db push` + 익명 로그인 + 클립 CRUD
- ⚠️ 잠복 드리프트: schema에 A-0 컬럼(isPublic/videoId) 있으나 client 미재생성. generate 시 db push 필요.

### U-4. eslint 9→10
- [ ] 플러그인(react-hooks/compiler) eslint 10 peer 확인 → `pnpm add -D eslint@10` → `pnpm lint`

### U-5. react-spinners 0.13→0.17
- [ ] `pnpm add react-spinners@0.17` → 스피너 표시 확인
