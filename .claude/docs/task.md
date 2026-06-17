# Task 실행 로그

> 완료 이력: `done.md` | 현재 계획: `plan.md` (Phase U)

---

## 진행 중: Phase U — 의존성 업그레이드 (승인 2026-06-17, 전부 포함)

각 단계 독립 커밋·검증. 완료 시 done.md로 이관.

### U-0. 안전한 마이너/패치 + 베이스라인
- [ ] `pnpm update` 마이너/패치 (next 16.2.9, react 19.2.7, @types/*, tailwind 4.3.1, postcss, axios 1.18, radix 1.6, shadcn 4.11, lucide 1.18, better-auth 1.6.19, eslint-config-next 16.2.9)
- [ ] `pnpm build` + `pnpm lint` + dev 부팅 = 회귀 베이스라인 확보

### U-1. zustand 4→5
- [ ] `pnpm add zustand@5`
- [ ] `videoStore.ts`·`systemStore.ts` v5 형태 점검 (`create<T>()(...)`)
- [ ] 검증: 구간 조정/저장/로드

### U-2. react-player 2→3 (player.tsx 재작성)
- [ ] (진입 전) v3 API 확인: `src`/`seekTo`/`onProgress`/`onDuration`
- [ ] `pnpm add react-player@3`
- [ ] `player.tsx` 재작성 (구간 루프·duration·시작 타임스탬프 재이식)
- [ ] 검증: 실제 재생·구간 반복

### U-3. Prisma 5→7 스택
- [ ] (진입 전) adapter-neon@7 생성자 · better-auth↔Prisma7 호환 · client import 경로 확인
- [ ] `pnpm add prisma@7 @prisma/client@7 @prisma/adapter-neon@7 @neondatabase/serverless@1`
- [ ] `prisma.config.ts` 신규 (datasource url 이전), schema `url`/`driverAdapters` 정리
- [ ] `lib/db.ts` 어댑터 생성 API 갱신
- [ ] 검증: `prisma validate` + `db push` + 익명 로그인 + 클립 CRUD (에디터 빨간 줄 해소)

### U-4. eslint 9→10
- [ ] 플러그인(react-hooks/compiler) eslint 10 peer 확인
- [ ] `pnpm add -D eslint@10`
- [ ] 검증: `pnpm lint`

### U-5. react-spinners 0.13→0.17
- [ ] `pnpm add react-spinners@0.17`
- [ ] 검증: 스피너 표시 (React 19 peerDep 경고 해소)
