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
| Phase 8 | react-player 리팩토링 | `loop` prop 제거, `onDuration` 기반 duration 취득, `onProgress` 구간 루프, react-player@2.16.1 |
| Phase 9 | Bulletproof React 구조 | feature 기반 폴더 구조, `lib/` `features/` `stores/` `hooks/` `utils/` `components/` 분리, `libs/` `shared/` 삭제 |
| Phase 6 리뷰 수정 | 버그/보안/정리 | `delete` + userId 소유권 검증, `defaultSession` 제거, `console.log` 제거, 응답 body 통일 |
| Phase 10 | React Compiler + ESLint | `babel-plugin-react-compiler` 제거, `eslint-plugin-react-compiler` 추가, flat config 전환, feature 크로스 임포트 금지 |
| Phase 12 | 단방향 데이터 흐름 정리 | `timeRangeStore` 삭제 → `fullLeng` videoStore 통합, Player store import 제거 → `onDurationChange` prop, ClipList `handleVideoChange` → `useVideoControl.loadClip` |

---

## 리스크 잔존 항목

| 항목 | 상태 |
|------|------|
| `react-spinners` React 19 peerDep 경고 | 런타임 이상 없음, 공식 업데이트 대기 |
| `prisma db push` 미실행 | DATABASE_URL 설정 후 실행 필요 |
| `logout` 순서 (`deleteTmpUserData` → `signOut`) | cascade 삭제 후 signOut 에러 가능 — DB 연결 후 확인 필요 |

---

## Phase 11 — 아키텍처 정리

> 목표: 평가에서 식별된 구조적 불일치 제거

### Phase 11A — 네이밍 & 죽은 코드

| 작업 | 대상 | 내용 |
|------|------|------|
| 스토어 네이밍 통일 | `timeRangeStore.ts`, `Player.tsx`, `page.tsx` | `TimeRangeStore` → `timeRangeStore` (camelCase, videoStore와 일치) |
| 죽은 파일 삭제 | `types/next-auth.d.ts` | better-auth 사용 중 — next-auth 타입 선언 불필요 |
| 빈 폴더 삭제 | `shared/` | Phase 9에서 삭제 의도였으나 잔존, 혼란 제거 |

### Phase 11B — page.tsx 비즈니스 로직 분리

- `features/video/hooks/useVideoControl.ts` 신규 생성
- 이관 대상: `handleVideoSet` 로직(`setVideo(url)`), `handleVideoClipping` 로직(`saveClip(name)`)
- 스토어 직접 구독도 훅 내부로 이동 (`currentMin`, `currentMax`, `videoUrl`, `resetVideoState`, `resetTimeRange`, `setVideoUrl`)
- `page.tsx`는 UI 상태(`name`, `searchInput` ref, `isFocused`)만 유지

### Phase 11C — API 에러 처리 통일

| 파일 | 현재 | 변경 |
|------|------|------|
| `app/api/video/route.ts` POST | `throw error` | `NextResponse.json({ error: 'Internal server error' }, { status: 500 })` |
| `app/api/video/[id]/route.ts` DELETE | `throw error` | 동일 |

**범위 외**: `console.log` → `console.error` (ClipList.tsx) — 별도 판단 후 포함 여부 결정

---

**순서**: 11A → 11B → 11C (각 단계 독립적, 순차 실행)

---

## Phase 12 — 단방향 데이터 흐름 정리

> 목표: 점검에서 확인된 3가지 단방향 위반 제거

### 현황 요약

| 위반 | 파일 | 내용 |
|------|------|------|
| #1 | `Player.tsx` | props로 상태 받으면서 같은 스토어에 직접 쓰기 |
| #2 | `ClipList.tsx` | 컴포넌트 내부에서 스토어 액션 5개 직접 orchestrate |
| #3 | 두 스토어 | `rangeMin/Max`가 `currentMin/Max`를 미러링 — 책임 혼재 |

---

### Phase 12A — timeRangeStore 흡수

**변경 내용**

- `timeRangeStore`의 `fullLeng` → `videoStore`로 이동
- `rangeMin`, `rangeMax` 제거 (= `currentMin/Max` 미러링이므로 불필요)
- `timeRangeStore.ts` 파일 삭제

**영향 파일**: `Player.tsx`, `page.tsx`, `timeRangeStore.ts`, `videoStore.ts`

**판단 근거**: `rangeMin/Max`는 `Player.tsx` L28-30에서 `setRangeMin(currentMin)`으로만 동기화됨. `fullLeng`은 영상 메타정보로 `videoStore`에 속하는 것이 자연스러움.

---

### Phase 12B — Player를 순수 UI 컴포넌트로

**변경 내용**

- Player에서 `videoStore`, `timeRangeStore` import 전면 제거
- 현재 store 직접 쓰기 로직을 콜백 props로 교체

| 현재 (store 직접) | 변경 후 (props 콜백) |
|---|---|
| `onDuration` 내 `setCurrentMin/Max`, `setFullLeng` | `onDurationChange(duration, params)` prop 추가 |
| `onProgress` 내 `seekTo(currentMin)` | Player 내부에서 처리 (seekTo는 ref 조작이므로 유지) |

- `onDurationChange` 처리 로직은 `useVideoControl` 훅으로 이동
- Player는 `videoUrl`, `currentMin`, `currentMax`, `onDurationChange` props만 받는 순수 UI

**영향 파일**: `Player.tsx`, `useVideoControl.ts`, `page.tsx`

---

### Phase 12C — ClipList 비즈니스 로직 분리

**변경 내용**

- `useVideoControl`에 `loadClip(clip: Video)` 함수 추가
  - 현재 `ClipList.tsx`의 `handleVideoChange` 5-line orchestration 흡수
- `ClipList.tsx`는 `loadClip` 호출만 유지

**영향 파일**: `ClipList.tsx`, `useVideoControl.ts`

---

### Phase 12 완료 후 데이터 흐름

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

**순서**: 12A → 12B → 12C (12A 완료 후 12B 진행, 각 단계에서 빌드 통과 확인)
