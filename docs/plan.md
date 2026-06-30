# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> 디자인 시스템 구현(Phase D)은 완료되어 `done.md`로 이관. 상세 계획은 git 이력 참조(커밋 e435c98).

---

## 현재 범위 — "최소 데모 먼저"

> 결정(2026-06-10): 스파인 전체가 아니라 **A + J만 먼저 출하**해 "공유되는 클립 앱"을 빠르게 띄운다. 차별점 M(집계)·N(검색·AI)은 데모 배포 후 재결정.
>
> **진행 경과**: Phase U(2026-06-17) → SWR→React Query 전환(2026-06-23) → Phase A 백엔드·프론트 전체(~2026-06-29) → 공개 페이지 디자인 폴리시 D0~D6(2026-06-30). 전부 `done.md`.
> **현재**: **남은 활성 계획은 Phase J(키보드 단축키) 하나** — 미착수.

| 범위            | 내용                           | 비고                       |
| --------------- | ------------------------------ | -------------------------- |
| **Phase A**     | 공유 클립 페이지 + 기조 재설계 | ✅ 완료 → `done.md`        |
| **Phase J**     | 키보드 단축키                  | **활성** (분해 완료, 미착수) |
| M·N·I·H·F·C(풀) | **보류**                       | A·J 출하 후 재결정         |

---

## 리스크 잔존 항목

| 항목             | 상태                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------- |
| eslint 9→10 보류 | `eslint-plugin-react`가 eslint 10 비호환(`context.getFilename` 제거) — 상류 지원 시 U-4 재개 |

> logout 순서 리스크는 A-1(로그아웃=세션종료 전환)으로 해소됨.

---

## 정리 백로그 (비긴급)

> axios 유지 결정(2026-06-24): fetch로도 가능하나 **전역 세션(401) 처리를 인터셉터 한곳에서** 한다는 명분으로 axios를 둔다. 단 현재 인터셉터가 no-op이라 그 명분이 코드로 실현돼 있지 않음 → 아래.

- [ ] **axios 401 인터셉터** (`lib/axios.ts`): no-op → 실제 동작. 서버 라우트가 주는 `401`(세션 만료/무효)을 **response 인터셉터**에서 공통 처리.
  - 주의: ① 반드시 `Promise.reject`로 재던짐(안 하면 RQ가 에러 인식 못 함) ② 인터셉터는 React 밖 → `window.location`/store로(`useRouter` 불가) ③ **익명 자동로그인과 충돌 금지** — 백그라운드 refetch 401에 화면 날리지 말 것
  - 선결정 필요: 401 시 동작 = 로그인 리다이렉트 / 익명 재로그인 시도 / 토스트 중 택
- (참고) RQ 레이어는 통일 완료 — 뮤테이션 훅 추출 + `videoKeys` 키 팩토리(`features/video/api/video.ts`).

---

## Phase A — 공유 클립 + 기조 재설계 (완료)

> 백엔드(A-0~A-4)·프론트(A-0c·A-5~A-8) 전체 완료 → `done.md`. 세부 위치·결정은 그쪽 참조.
> **확정값(후속 Phase 전제)**: TTL 30일 비활성 · `/explore` 최신순(`id desc`) · 비활성 판정 = 최신 `Session.updatedAt` · 공개 기본값 `false`(opt-in) · 라우트 키 = DB `id`.

### 변경 금지 / 주의 (후속 작업에도 유효)

- `Player.tsx`는 순수 UI 유지 — `/clip/[id]`에서도 store 주입 없이 props로만.
- cascade(`onDelete: Cascade`) 유지 — durable은 TTL 쿼리 필터로 달성.
- 스타일은 디자인 시스템 계층 준수(하드코딩 hex 금지).

---

## Phase J — 키보드 퍼스트 인터랙션

> 전략 근거: `product.md` Direction J. **DB 변경 없음.** `react-hotkeys-hook` + 도움말 모달 1개. 난이도 ★.

### 단축키 매핑

| 키        | 동작                       | 연결 지점                              |
| --------- | -------------------------- | -------------------------------------- |
| `Space`   | 재생 / 정지                | `Player.tsx` 재생 상태 토글            |
| `[` / `]` | 현재 시점을 구간 시작 / 끝 | `videoStore.currentMin` / `currentMax` |
| `S`       | 현재 구간 클립 저장        | `useVideoControl.saveClip(name)`       |
| `1`–`9`   | n번째 저장 클립 로드       | `useVideoControl.loadClip(clip)`       |
| `?`       | 단축키 도움말 모달         | J-2                                    |

### J-0. 의존성

- `pnpm add react-hotkeys-hook`.

### J-1. 단축키 훅 배선 (`features/video/hooks/useKeyboardShortcuts.ts` 신규)

- `useHotkeys`로 위 매핑을 기존 `useVideoControl`/`videoStore`에 연결.
- 입력 필드(제목 input 등) 포커스 시 단축키 비활성 — `enableOnFormTags` off 유지.
- **재생/정지 주의**: 현재 `Player.tsx`는 순수 UI(store 미참조). `Space` 토글을 위해 `playing` 상태를 page/store 한 곳에만 최소 추가하고 Player에 prop으로 주입.

### J-2. 도움말 모달 (`features/video/components/ShortcutHelp.tsx` 신규)

- `?` 입력 시 단축키 목록 모달. shadcn `Dialog` 재사용, 디자인 시스템 계층 준수.

### J-3. (선택) 사용자 커스텀 바인딩 — 보류

- 기본값 고정으로 먼저 출하. localStorage 커스터마이즈는 데모엔 불필요 → 과도 구현 지양, 후속.

### 구현 순서

```
J-0 (설치) → J-1 (훅·배선, playing 상태 최소 추가) → J-2 (도움말 모달)
```

### 체크리스트

- [ ] J-0: `react-hotkeys-hook` 설치
- [ ] J-1: `useKeyboardShortcuts` + `playing` 상태 최소 추가 + 폼 포커스 가드
- [ ] J-2: `ShortcutHelp` 모달 (`?`)

---

## 디자인 폴리시 — 공개 페이지 (완료)

> **D0~D6 전체 완료(2026-06-30)** → `done.md`. 선결정 확정: **P1 = 라이트 전용** · **P2 = 쿨다크 푸터 토큰 신설**.
> 결과 요약: 전역 Toast(`showToast`) · lucide 아이콘 통일 · 복사 로직 공통 훅 `useCopyToast` · 빈/에러/not-found 공통 `EmptyState` · 카드/스켈레톤/푸터(`--footer`) 정비. 상세는 `done.md`, 코드는 커밋 `1d9cd9f`·`5b11c1f`·`f68552f`.
