# 완료 이력

> 현대화 작업 완료 기록 — 현재 진행 작업은 `plan.md` / `task.md` 참조

---

## Phase 완료 이력

| Phase | 내용 | 완료일 | 결과 |
|-------|------|--------|------|
| Phase 1 | Tailwind CSS 3 → 4 | 2026-05-27 | tailwindcss@4.3.0, globals.css `@import` 방식 전환, tailwind.config.js 삭제 |
| Phase 2 | TypeScript 현대화 | 2026-05-27 | tsconfig target `ES2022`, baseUrl 제거, typescript@6.0.3 |
| Phase 3 | Next.js 16 + React 19 | 2026-05-27 | next@16.2.6, react@19.2.6, `await cookies()`, async params, viewport 분리 |
| Phase 4 | 기술 부채 해결 | 2026-05-27 | `.env.local` 생성, `page.tsx`/`player.tsx` 잔여 이슈 수정 |
| Phase 5 | 문서 현행화 | 2026-05-27 | — |
| Phase 6 | better-auth 마이그레이션 | 2026-05-27 | iron-session/next-auth 제거, better-auth@1.6.11 + anonymous 플러그인, Prisma 스키마 재작성(User UUID), `/api/session` 삭제 |
| Phase 6 리뷰 수정 | 버그/보안/정리 | 2026-05-29 | `delete` + userId 소유권 검증, `defaultSession` 제거, `console.log` 제거, 응답 body 통일 |
| Phase 7 | API 코드 품질 | 2026-05-27 | Phase 6 재작성 과정에서 일괄 처리 완료 |
| Phase 8 | react-player 리팩토링 | 2026-05-28 | `loop` prop 제거, `onDuration` 기반 duration 취득, `onProgress` 구간 루프, react-player@2.16.1 |
| Phase 9 | Bulletproof React 구조 | 2026-05-29 | feature 기반 폴더 구조, `lib/` `features/` `stores/` `hooks/` `utils/` `components/` 분리 |
| Phase 10 | React Compiler + ESLint | 2026-05-29 | `babel-plugin-react-compiler` 제거, `eslint-plugin-react-compiler` 추가, flat config 전환, feature 크로스 임포트 금지 |
| Phase 12 | 단방향 데이터 흐름 정리 | 2026-05-29 | `timeRangeStore` 삭제 → `videoStore` 통합, Player store import 제거 → `onDurationChange` prop, ClipList `handleVideoChange` → `useVideoControl.loadClip` |
| Phase D | 디자인 시스템 구현 | 2026-06-02 | globals.css CSS 변수 Pinterest 팔레트로 교체, `--radius` 1rem, dead code 삭제. Header/page.tsx/clipList.tsx plain button → `<Button>` variant 전환. Slider 썸 `bg-primary`, track colors `#e60023`/`#dadad3` |
| Phase U | 의존성 업그레이드 | 2026-06-17 | next/react 패치, zustand 5, react-player 3, Prisma 7, react-spinners 0.17. eslint 10 보류. 커밋 `c3a586f`~`9ddc097` (세부 아래) |

---

## Phase 12 — 단방향 데이터 흐름 정리 (세부)

### 위반 해결 내역

| 위반 | 파일 | 조치 |
|------|------|------|
| #1 Player store 직접 쓰기 | `Player.tsx` | store import 제거, `onDurationChange` prop으로 교체 |
| #2 ClipList 스토어 orchestration | `ClipList.tsx` | `useVideoControl.loadClip(clip)` 단일 호출로 위임 |
| #3 두 스토어 rangeMin/Max 미러링 | `timeRangeStore` | `timeRangeStore` 삭제, `fullLeng` → `videoStore` 흡수 |

### 완료 후 데이터 흐름

```
useSession ──────────────────────────────→ Header
                                              │
URL 입력 → useVideoControl.setVideo() → videoStore
                                              │
                        ┌─────────────────────┤
                        ↓                     ↓
                     Player (props)        Slider (props)
                        │
              onDurationChange → useVideoControl → videoStore
```

**스토어**: `videoStore` 단일 진실 공급원, `systemStore` (toast)

---

## Phase U — 의존성 업그레이드 (세부, 2026-06-17)

| 단계 | 결과 |
|------|------|
| U-0 | 마이너/패치 일괄 (next 16.2.9, react 19.2.7, better-auth 1.6.19 등 within-major) |
| U-1 | zustand 4→5: `create<T>()(...)` 커리드 형태 전환 |
| U-2 | react-player 2→3: `player.tsx` 재작성 (`url`→`src`, ref=`HTMLVideoElement`). `youtube-video-element`의 `timeupdate`가 비신뢰적 → **`currentTime` 폴링(250ms)**으로 시작점 seek + 구간 반복. `next.config` `allowedDevOrigins: ['*.trycloudflare.com']` 추가 (localhost YouTube 봇월 → 터널 검증) |
| U-3 | Prisma 5→7: `prisma.config.ts`(`defineConfig` + Node `loadEnvFile`), `PrismaNeon({ connectionString })`, `prisma-client-js`가 v7에서도 `@prisma/client` 경로 유지. DB 옛 구조(better-auth 테이블 없음) → 동의 후 **`db push --force-reset`**, A-0 컬럼(`isPublic`/`videoId`/인덱스) 함께 반영 |
| U-4 | eslint 9→10: **보류** — `eslint-plugin-react@7.37.5`가 eslint 10 비호환(`context.getFilename` 제거). 상류 지원 시 재개 |
| U-5 | react-spinners 0.13→0.17: React 19 peerDep 경고 해소 |

> 관련 메모: [[youtube-embed-localhost-botwall]] (localhost 봇월 → 터널 테스트)
