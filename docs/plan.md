# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> 디자인 시스템 구현(Phase D)은 완료되어 `done.md`로 이관. 상세 계획은 git 이력 참조(커밋 e435c98).

---

## 현재 범위 — "최소 데모 먼저"

> 결정(2026-06-10): 스파인 전체가 아니라 **A + J만 먼저 출하**해 "공유되는 클립 앱"을 빠르게 띄운다. 차별점 M(집계)·N(검색·AI)은 데모 배포 후 재결정.
>
> **진행 경과**: Phase U(2026-06-17) → SWR→React Query 전환(2026-06-23) → Phase A 백엔드·프론트 전체(~2026-06-29) → 공개 페이지 디자인 폴리시 D0~D6(2026-06-30). 전부 `done.md`.
> **현재**: Phase J 진행 중 — J-1·J-3 완료, J-2는 `i`/`o` 완료(`S`·`1`–`9` 남음). J 테스트 중 파생된 **편집 타임라인 인터랙션**(세로선·루프 토글·엣지 프리뷰 시크)은 완료(2026-07-02) → `done.md`.

| 범위            | 내용                           | 비고                       |
| --------------- | ------------------------------ | -------------------------- |
| **Phase A**     | 공유 클립 페이지 + 기조 재설계 | ✅ 완료 → `done.md`        |
| **Phase J**     | 키보드 단축키                  | **활성** — J-1·J-3 완료, J-2 `S`/`1`–`9` 남음 (편집 타임라인 파생분 → `done.md`) |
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

### 선결정 (확정 2026-07-01)

- **`Space`(재생/정지) 드롭**: YouTube iframe 네이티브 단축키가 이미 처리 → Player `playing` 상태 리프트 불필요(KISS).
- **`i` / `o`(in/out 지정) = 방식 B(ref 리프트)**: 현재 재생 시각은 `HTMLVideoElement.currentTime`으로 존재하나 Player 내부 ref에 갇힘. store 매 프레임 write(리렌더 낭비)·imperative handle 대신 **playerRef를 page로 리프트해 눌린 순간에만 읽는다**. Player엔 `ref`만 주입 → 순수 UI 유지.
- **키 확정: `i`/`o` (2026-07-01)**: 구간 시작/끝을 영상 편집기 관례 `i`/`o`(in/out 포인트, Premiere·DaVinci)로 확정. 초기안 `[`/`]`·후보 `shift+s`/`shift+e` 폐기 — `shift+s`는 `S`(저장)와 니모닉 충돌, 기호 키는 `react-hotkeys-hook` code≠token 함정(`/` 등은 `event.code`가 `"slash"`라 `"shift+/"`가 안 먹음). `i`/`o`는 단독 알파벳이라 매칭 안전.

### 단축키 매핑

| 키        | 동작                            | 연결 지점                                     |
| --------- | ------------------------------- | --------------------------------------------- |
| `i` / `o` | 현재 재생 지점을 구간 in / out(시작/끝) | playerRef `currentTime` → `setCurrentMin/Max` |
| `S`       | 현재 구간 클립 저장             | `useVideoControl.saveClip(name)`              |
| `1`–`9`   | n번째 저장 클립 로드            | `useVideoControl.loadClip(clip)`              |
| `?`       | 단축키 도움말 모달              | J-3                                           |

### J-0. 의존성

- `pnpm add react-hotkeys-hook`. (설치·스텁 `use-video-hotkey.ts` 존재 → 확인만)

### J-1. Player 현재시각 노출 (방식 B — ✅ 완료)

- `playerRef`는 **optional prop**. Player 내부에서 `const ref = playerRef ?? internalPlayerRef`로 fallback → 외부 ref 있으면 그걸, 없으면 자기 것. (`forwardRef`·`next/dynamic` ref 통과 문제 회피, Player는 여전히 독립 완결)
- `page.tsx`만 `i`/`o`용으로 주입. `clipViewer.tsx`는 미주입(내부 ref로 구간 루프 동작). 소비자는 currentTime 필요할 때만 opt-in.

### J-2. 단축키 훅 배선 (`features/video/hooks/use-video-hotkeys.ts`)

- `useHotkeys`로 매핑을 `useVideoControl`/`videoStore`/playerRef에 연결.
- 입력 필드(URL·클립이름 input) 포커스 시 비활성 — `enableOnFormTags` off 유지.
- `S` 저장 이름: 현재 `nameRef`(page 로컬) → 훅 호출 시 이름 소스를 인자로 전달.
- `1`–`9`: 클립 리스트(`useVideoList`) n번째 → `loadClip`.

### J-3. 도움말 모달 (`features/video/components/ShortcutHelp.tsx` 신규)

- `?` 입력 시 단축키 목록 모달. shadcn `Dialog` 재사용, 디자인 시스템 계층 준수.

### J-4. (선택) 사용자 커스텀 바인딩 — 보류

- 기본값 고정으로 먼저 출하. localStorage 커스터마이즈는 데모엔 불필요 → 과도 구현 지양, 후속.

### 구현 순서

```
J-0 (설치·확인) → J-1 (playerRef 리프트) → J-2 (훅 배선: `i`/`o`·`S`·`1`–`9`) → J-3 (도움말 모달)
```

### 체크리스트

- [x] J-0: `react-hotkeys-hook` 설치 확인
- [x] J-1: `playerRef` = optional prop + Player 내부 fallback(`playerRef ?? internalPlayerRef`). page만 주입, clipViewer는 미주입(내부 ref)
- [ ] J-2: `i`/`o` 완료(범위 가드 + t=0 허용 `time !== undefined`). **남음**: `S`(저장)·`1`–`9`(클립 로드) 미배선 + `i`/`o` 핸들러 `console.log` 디버그 잔여 제거
- [x] J-3: `shortcut-help-dialog.tsx` + `shift+slash`(`?`) 배선

---

## 디자인 폴리시 — 공개 페이지 (완료)

> **D0~D6 전체 완료(2026-06-30)** → `done.md`. 선결정 확정: **P1 = 라이트 전용** · **P2 = 쿨다크 푸터 토큰 신설**.
> 결과 요약: 전역 Toast(`showToast`) · lucide 아이콘 통일 · 복사 로직 공통 훅 `useCopyToast` · 빈/에러/not-found 공통 `EmptyState` · 카드/스켈레톤/푸터(`--footer`) 정비. 상세는 `done.md`, 코드는 커밋 `1d9cd9f`·`5b11c1f`·`f68552f`.
