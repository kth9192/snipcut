# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md`

---

## 완료 이력

| Phase | 내용 | 결과 |
|-------|------|------|
| Phase 1 | Tailwind CSS 3 → 4 | tailwindcss@4.3.0, globals.css `@import` 방식 전환, tailwind.config.js 삭제 |
| Phase 2 | TypeScript 현대화 | tsconfig target `ES2022`, baseUrl 제거, typescript@6.0.3 |
| Phase 3 | Next.js 16 + React 19 | next@16.2.6, react@19.2.6, `await cookies()`, async params, viewport 분리 |
| Phase 4 | 기술 부채 해결 | `.env.local` 생성, `page.tsx`/`player.tsx` 잔여 이슈 수정 |
| Phase 6 | better-auth 마이그레이션 | iron-session/next-auth 제거, better-auth@1.6.11 + anonymous 플러그인, Prisma 스키마 재작성(User UUID), `/api/session` 삭제 |
| Phase 7 | API 코드 품질 | Phase 6 재작성 과정에서 일괄 처리 완료 |

---

## 진행 예정

### Phase 8 — react-player 리팩토링

**배경**: 구간 루프가 제대로 동작하지 않음. `loop` prop + YouTube `end` playerVar 조합에서 loop 재시작이 `currentMin`이 아닌 0초 기준으로 작동.

**변경 파일**: `app/components/player.tsx` 단일 파일

| 항목 | 현재 | 변경 |
|------|------|------|
| 구간 루프 | `loop` prop + YouTube `end` | `loop` 제거 + `onProgress`에서 `playedSeconds >= currentMax` 시 `seekTo(currentMin)` |
| duration 취득 | `onReady`에서 `getDuration()` | `onDuration` 콜백으로 교체 |
| videoUrl useEffect | `getDuration()` 호출 (항상 0) | duration 초기화 제거 → `onDuration`에서 처리 |
| 코드 정리 | console.log 5개, 주석 코드 | 전부 제거 |
| 미사용 변수 | `rangeMax` | 제거 |
| package.json | `react-player: ^2.12.0` | `^2.16.1` 로 업데이트 |

---

### Phase 9 — Bulletproof React 구조 리팩토링

**목표**: feature 기반 폴더 구조 도입으로 도메인 경계 명확화

**최종 구조**:
```
src/
├─ app/                    # Next.js App Router (라우팅·레이아웃만)
│  ├─ api/
│  ├─ layout.tsx / page.tsx / globals.css / favicon.ico / loading.tsx
│  └─ providers.tsx        # swrProvider 통합
├─ features/
│  ├─ auth/
│  │  ├─ api/              # authClient.ts, user.ts
│  │  ├─ components/       # Header.tsx
│  │  └─ hooks/            # useSession.ts
│  └─ video/
│     ├─ api/              # video.ts
│     ├─ components/       # Player.tsx, Slider.tsx, ClipList.tsx
│     ├─ stores/           # videoStore.ts, timeRangeStore.ts
│     └─ types/            # video.ts
├─ components/             # Toast.tsx
├─ lib/                    # auth.ts, db.ts, axios.ts
├─ stores/                 # systemStore.ts
├─ hooks/                  # useAlert.ts
├─ types/                  # next-auth.d.ts
└─ utils/                  # utils.ts
```

**작업 단계**:

| 단계 | 내용 |
|------|------|
| 1 | `src/` 도입 + `app/` → `src/app/` 이동 + tsconfig `paths` 수정 |
| 2 | `src/lib/` 구성 (`libs/server/` 이동, `shared/instance.ts` 이동) |
| 3 | `src/stores/`, `src/hooks/`, `src/utils/`, `src/types/`, `src/components/` 구성 (globalStore 분해 포함) |
| 4 | `src/features/auth/` 구성 |
| 5 | `src/features/video/` 구성 |
| 6 | `src/app/page.tsx` import 경로 일괄 수정 |
| 7 | 기존 폴더(`libs/`, `shared/`, `types/`) 삭제 |

**tsconfig 변경**:
```json
// 현재
"paths": { "@/*": ["./*"] }
// 변경
"paths": { "@/*": ["./src/*"] }
```

**리스크**:
- `src/app/` 이동 시 Next.js가 즉시 인식 — 단계 1 완료 후 빌드 확인 필수
- `globalStore.ts` 분해 시 import 참조 누락 주의

---

## 리스크 잔존 항목

| 항목 | 상태 |
|------|------|
| `react-spinners` React 19 peerDep 경고 | 런타임 이상 없음, 공식 업데이트 대기 |
| `prisma db push` 미실행 | DATABASE_URL 설정 후 실행 필요 |
