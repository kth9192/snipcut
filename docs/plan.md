# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> 디자인 시스템 구현(Phase D)은 완료되어 `done.md`로 이관. 상세 계획은 git 이력 참조(커밋 e435c98).

---

## 현재 범위 — "최소 데모 먼저"

> 결정(2026-06-10): 스파인 전체가 아니라 **A + J만 먼저 출하**해 "공유되는 클립 앱"을 빠르게 띄운다. 차별점 M(집계)·N(검색·AI)은 데모 배포 후 재결정.
>
> **진행 경과**: Phase U(2026-06-17) → SWR→React Query 전환(2026-06-23) → Phase A 백엔드·프론트 전체(~2026-06-29) → 공개 페이지 디자인 폴리시 D0~D6(2026-06-30). 전부 `done.md`.
> **현재**: Phase J 완료(2026-07-02) → `done.md`. `i`/`o`·`?` 도움말 완료, 저장은 이름 입력창 **Enter**로 확정(`S` 전역키 폐기), `1`–`9` 클립 로드는 범위 제외. J 파생 **편집 타임라인 인터랙션**(세로선·루프 토글·엣지 프리뷰 시크)도 완료. **API 에러 응답 계약 통일 + 저장/뮤테이션 실패 피드백**(2026-07-06)도 완료 → `done.md`(커밋 `a964ccd`).

| 범위            | 내용                           | 비고                       |
| --------------- | ------------------------------ | -------------------------- |
| **Phase A**     | 공유 클립 페이지 + 기조 재설계 | ✅ 완료 → `done.md`        |
| **Phase J**     | 키보드 단축키                  | ✅ 완료 → `done.md` (`i`/`o`·`?`·Enter 저장. `S`·`1`–`9` 폐기) |
| M·N·I·H·F·C(풀) | **보류**                       | A·J 출하 후 재결정         |

---

## 커스텀 플레이어 컨트롤 — iframe 포커스 트랩 제거 (Phase J 후속)

> **문제**: YouTube는 교차출처 iframe이라, 영상/컨트롤 클릭으로 포커스가 iframe에 들어가면 `i`/`o` keydown이 부모 `document`(react-hotkeys-hook)에 도달 못 함 → "단축키가 가끔 안 먹음". 키를 iframe 안에서 가로채는 건 보안 경계라 불가 → **포커스를 iframe 밖에 두는 방식으로 해결.**
> **근거**: react-player v3 ref = `HTMLVideoElement`(통합 media API, 이미 `currentTime`/`duration` 사용) → 커스텀 컨트롤도 `ref` 위에 얹으면 플랫폼 무관 유지. 비유튜브는 현재 범위 외(memory `playlist-out-of-scope`)라 "유연성 손실" 우려도 성립 안 함.

### 선결정 (확정 2026-07-02)

1. **play/pause 제어** ✅: 이미 리프트된 공유 `playerRef`로 `ref.paused ? play() : pause()`. 아이콘 상태는 `onPlay`/`onPause`로 동기화 → state 리프트 불필요, Player 순수 UI 유지.
2. **포커스 트랩 제거** ✅: 플레이어 `pointer-events:none` + 투명 오버레이(부모, 클릭=play/pause). 오버레이·버튼은 부모라 포커스가 iframe에 안 넘어감 → `i`/`o` 항상 작동. (대안 "포커스 되뺏기"는 fragile → 기각)
3. **스코프(최소)** ✅: play/pause + mute만 커스텀. 시크는 기존 range 슬라이더 + `PlayheadMarker` 재사용. 스크럽바·풀스크린·화질·자막·PiP = 후속(YAGNI).
4. **`Space`=play/pause** ✅ 재도입: controls off로 YT가 Space를 안 먹으니 직접 재생/정지로 복원(Phase J 때 드롭했던 것).
5. **초기 재생** ✅: autoplay-muted 유지(현행).

### 작업 (선결정 후)

- [ ] K-1 Player: `controls={false}` + `pointer-events:none` + 투명 오버레이(클릭 토글) + 컨트롤 바(play/pause·mute). `isPlaying`/`isMuted`는 media 이벤트로 동기화, 토글은 `ref`.
- [ ] K-2 포커스 검증: 영상/컨트롤 조작 후에도 `i`/`o` 작동 확인.
- [ ] K-3 (선택) `Space` hotkey 재도입 + 도움말 모달 항목 추가.
- [ ] K-4 루프 상호작용 점검: pause 중 루프 시크 방지 등.

> **변경 파일**: `player.tsx`(주), `page.tsx`(오버레이·레이아웃 소폭), (선택) `use-video-hotkeys.ts`·`shortcut-help-dialog.tsx`.
> **주의**: Player 순수 UI 유지(store 미참조). 슬라이더 max 시크 `-2` 보정([page.tsx:159](../app/page.tsx))과 `o` 단축키 동작 일치도 이때 함께 정리(현재 `o`엔 그 보정 없음).

---

## 리스크 잔존 항목

| 항목             | 상태                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------- |
| eslint 9→10 보류 | `eslint-plugin-react`가 eslint 10 비호환(`context.getFilename` 제거) — 상류 지원 시 U-4 재개 |

> logout 순서 리스크는 A-1(로그아웃=세션종료 전환)으로 해소됨.

---

## Phase A — 공유 클립 + 기조 재설계 (완료)

> 백엔드(A-0~A-4)·프론트(A-0c·A-5~A-8) 전체 완료 → `done.md`. 세부 위치·결정은 그쪽 참조.
> **확정값(후속 Phase 전제)**: TTL 30일 비활성 · `/explore` 최신순(`id desc`) · 비활성 판정 = 최신 `Session.updatedAt` · 공개 기본값 `false`(opt-in) · 라우트 키 = DB `id`.

### 변경 금지 / 주의 (후속 작업에도 유효)

- `Player.tsx`는 순수 UI 유지 — `/clip/[id]`에서도 store 주입 없이 props로만.
- cascade(`onDelete: Cascade`) 유지 — durable은 TTL 쿼리 필터로 달성.
- 스타일은 디자인 시스템 계층 준수(하드코딩 hex 금지).

