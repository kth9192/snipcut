# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> 디자인 시스템 구현(Phase D)은 완료되어 `done.md`로 이관. 상세 계획은 git 이력 참조(커밋 e435c98).

---

## 현재 범위 — "최소 데모 먼저"

> 결정(2026-06-10): 스파인 전체가 아니라 **A + J만 먼저 출하**해 "공유되는 클립 앱"을 빠르게 띄운다. 차별점 M(집계)·N(검색·AI)은 데모 배포 후 재결정.
>
> **갱신(2026-06-17)**: Phase U(의존성 업그레이드) 완료 → `done.md`.
> **갱신(2026-06-23)**: **Phase A 백엔드/코어 완료**(A-0~A-4 + A-5 링크복사) → `done.md`. **남은 건 프론트 4건**: A-5 공개 토글 UI · A-6 `/clip/[id]` · A-7 `/explore` · A-8 `/privacy`.

| 범위            | 내용                           | 비고                         |
| --------------- | ------------------------------ | ---------------------------- |
| **Phase A**     | 공유 클립 페이지 + 기조 재설계 | 백엔드 완료, **프론트 잔여** |
| **Phase J**     | 키보드 단축키                  | 분해 완료, A 직후            |
| M·N·I·H·F·C(풀) | **보류**                       | A·J 출하 후 재결정           |

---

## 리스크 잔존 항목

| 항목             | 상태                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------- |
| eslint 9→10 보류 | `eslint-plugin-react`가 eslint 10 비호환(`context.getFilename` 제거) — 상류 지원 시 U-4 재개 |

> logout 순서 리스크는 A-1(로그아웃=세션종료 전환)으로 해소됨.

---

## Phase A — 남은 프론트 작업

> 백엔드(A-0~A-4 · A-5 링크복사) 완료 → `done.md`. 아래만 잔여.
> **선결정 확정값**: TTL 30일 비활성 · `/explore` 최신순(`id desc`) · 비활성 판정 = 최신 `Session.updatedAt`.

### 선결정 (구현)

| 항목            | 채택안                       | 이유                          |
| --------------- | ---------------------------- | ----------------------------- |
| 토글 UI         | 아이콘 `Button`              | Switch 프리미티브/의존성 불필요(KISS) |
| 비공개 링크복사 | disabled                     | 비공개는 `/clip/[id]` 404     |
| /explore 페이징 | "더 보기" 버튼               | 무한스크롤 과함(YAGNI)        |
| 썸네일          | next/image + `i.ytimg.com`   | OG·그리드 공용                |

### A-0c. 공통 선행 ✅ 완료 → `done.md`

> 타입 확장 · `extractVideoId` nocookie 수정 · `thumbnailUrl` 헬퍼 · next/image `i.ytimg.com` 완료.
> **범위 제약(유지)**: 플레이리스트/비유튜브 = 범위 외 → `videoId` nullable, 폴백은 **호출 컴포넌트 책임**(A-6 OG 비움 / A-7 카드 플레이스박스). 상세 `done.md` · memory.

### A-5. 공개/비공개 토글 UI ✅ 완료 → `done.md`

- clipList → `Clip` 컴포넌트 분리. 삭제·공개토글을 `useMutation`+`invalidateQueries`(인라인)로.
- 공개 토글 = `Switch`(`checked={isPublic}` 제어). **아이콘 Button(Globe/Lock) 대신 Switch 채택.**
- **링크 복사 = publish-on-share**: 비공개면 복사 버튼이 `toggleClipPublic(id,true)` 먼저 호출(`mutate` per-call `onSuccess`) → 공개 전환 후 복사. (기존 "비공개 시 disabled" 안을 대체.)
- 목록 스피너는 `isLoading`만(refetch 깜빡임 제거). 잔여(소): 토글 자체엔 토스트 없음(복사만).

### A-6. `/clip/[id]` 공유 페이지 (`app/clip/[id]/page.tsx`)

- 서버 컴포넌트: `client.video.findFirst({ where: { id, isPublic: true } })` → 없으면 `notFound()`. 중복 조회는 `react`의 `cache()`로 dedup(메타+페이지).
- `generateMetadata`로 OG(제목=`name`·이미지=`thumbnailUrl`) → SNS 미리보기. `layout.tsx`에 `metadataBase` 추가.
- 재생: Player가 `ssr:false`+클라 훅이라 **클라 래퍼**(`clipViewer.tsx`) 신설 — `startAt`/`endAt`→`currentMin`/`currentMax`, `onDurationChange` no-op. **Player 무수정**(props만).
- **레이아웃 deferral**: 공유 받은 로그아웃 방문자는 현재 루트 `Header` 그대로 노출 — 정상 작동(미관만, 버그 아님). 인증 앱과 분리한 `(public)` 라우트 그룹(가벼운 퍼블릭 헤더)은 **A-7(/explore) 들어올 때** 함께 도입. 지금은 YAGNI.

### A-7. `/explore` 갤러리 (`app/explore/page.tsx`)

- `useInfiniteQuery`로 `GET /api/video/public`(커서·최신순) 소비. 카드 → `/clip/[id]` 링크.
- 반응형 그리드 + 썸네일, 바닐라 `animate-pulse` 스켈레톤, **"더 보기" 버튼**.

### A-8. 개인정보처리방침 (`app/privacy/page.tsx`) + 푸터 (`layout.tsx`)

- 정적 페이지: 익명 운영(이메일·실명 미수집), 수집 항목(세션 IP/UA·저장 클립), 공개 클립 보존, 보관기간(30일 비활성 정리), 파기(탈퇴 버튼), 제3자 제공 없음, 문의 `kth9193@gmail.com`.
- **푸터 신설**(현재 없음): `layout.tsx`에 미니 푸터 → `/privacy`·`/explore` 링크.

### 구현 순서 (잔여)

```
A-0c 공통 → A-5 토글 UI → A-6 (/clip/[id]) → A-7 (/explore) → A-8 (/privacy + 푸터)
```

### 변경 금지 / 주의

- `Player.tsx`는 순수 UI 유지 — `/clip/[id]`에서도 store 주입 없이 props로만.
- cascade(`onDelete: Cascade`) 유지 — durable은 TTL 쿼리 필터로 달성.
- 스타일은 디자인 시스템 계층 준수(하드코딩 hex 금지).

### 체크리스트

- [x] A-0: `Video.isPublic` + `videoId` + index
- [x] A-0b: `extractVideoId` 유틸 + `POST` 적용 + 백필 스크립트 + 테스트
- [x] A-1: 로그아웃에서 삭제 제거 (`signOut`만)
- [x] A-2: Header 탈퇴 버튼 + 확인 다이얼로그
- [x] A-3: `/api/cron/cleanup` + `vercel.json` + `CRON_SECRET`
- [x] A-4: `GET /api/video/[id]` + `PATCH` + `GET /api/video/public`
- [x] A-0c: `Video` 타입 확장 + nocookie 수정 + `thumbnailUrl` 헬퍼 + next/image `i.ytimg.com`
- [x] A-5: 공개 토글 UI(Switch) + 공유=publish-on-share
- [x] A-6: `/clip/[id]` + `generateMetadata` OG (cache dedup)
- [ ] A-7: `/explore` 갤러리(스켈레톤·페이지네이션)
- [ ] A-8: `/privacy` 정적 페이지 + 푸터 링크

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
