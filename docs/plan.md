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
> **갱신(2026-06-24)**: **A-5·A-6 완료** → `done.md`. 메인 디자인 정체성(쿨톤 팔레트·에디토리얼 레이아웃·Pretendard 폰트) 적용(커밋 `5c7d330`). **남은: A-7 진행 중 · A-8.**
> **갱신(2026-06-29)**: **A-7 `/explore` 갤러리 구현 완료**(`useInfiniteQuery`·카드·3열 그리드·더보기 버튼·반응형 스켈레톤, `tsc --noEmit` 통과). **남은: A-8.**
> **갱신(2026-06-29)**: **A-8 완료**(`/privacy` + 푸터 + gnb `/explore` 진입점) → **Phase A 프론트 전체 완료** → `done.md`. 리브랜딩 **Youtube-clipper → Snipcut**(상표 리스크 회피·텍스트 워드마크). **다음: Phase J.**
> **갱신(2026-06-29)**: 앱 실행 스크린샷 검증 → **공개 페이지 디자인 폴리시 트랙** 추가(아래 신규 절). 메인 OK, 공유 뷰어·explore·카드 정비. Phase J와 병행 가능.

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

## 정리 백로그 (비긴급)

> axios 유지 결정(2026-06-24): fetch로도 가능하나 **전역 세션(401) 처리를 인터셉터 한곳에서** 한다는 명분으로 axios를 둔다. 단 현재 인터셉터가 no-op이라 그 명분이 코드로 실현돼 있지 않음 → 아래.

- [ ] **axios 401 인터셉터** (`lib/axios.ts`): no-op → 실제 동작. 서버 라우트가 주는 `401`(세션 만료/무효)을 **response 인터셉터**에서 공통 처리.
  - 주의: ① 반드시 `Promise.reject`로 재던짐(안 하면 RQ가 에러 인식 못 함) ② 인터셉터는 React 밖 → `window.location`/store로(`useRouter` 불가) ③ **익명 자동로그인과 충돌 금지** — 백그라운드 refetch 401에 화면 날리지 말 것
  - 선결정 필요: 401 시 동작 = 로그인 리다이렉트 / 익명 재로그인 시도 / 토스트 중 택
- (참고) RQ 레이어는 통일 완료 — 뮤테이션 훅 추출 + `videoKeys` 키 팩토리(`features/video/api/video.ts`).

---

## Phase A — 프론트 (완료)

> 백엔드·프론트 전체 완료 → `done.md`. **다음은 Phase J.**
> **선결정 확정값**: TTL 30일 비활성 · `/explore` 최신순(`id desc`) · 비활성 판정 = 최신 `Session.updatedAt`.

### 선결정 (구현)

| 항목            | 채택안                       | 이유                          |
| --------------- | ---------------------------- | ----------------------------- |
| 토글 UI         | `Switch`(제어형)             | A-5 실제 채택 (아이콘 Button 안 씀)   |
| 비공개 링크복사 | **publish-on-share**         | 복사 시 공개 전환(A-5 실제, disabled 대체) |
| /explore 페이징 | "더 보기" 버튼               | 무한스크롤 과함(YAGNI)        |
| 썸네일          | next/image + `i.ytimg.com`   | OG·그리드 공용                |

### 구현 순서

```
A-0c ✅ → A-5 ✅ → A-6 ✅ → A-7 ✅ → A-8 ✅ — Phase A 프론트 완료 · 다음 Phase J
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
- [x] A-7: `/explore` 갤러리(스켈레톤·페이지네이션·더보기) — 진입점 링크는 A-8에서
- [x] A-8: `/privacy` 정적 페이지 + 푸터 + 진입점(gnb `/explore`) + 리브랜딩(Snipcut)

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

## 디자인 폴리시 — 공개 페이지 (신규 트랙, 2026-06-29)

> 근거: 앱 실행 스크린샷 검증(메인/explore/clip). 메인은 완성도 높음 → 손 안 댐. **공개 얼굴(공유 뷰어·explore·카드)이 허전**해 우선 정비. 디자인 시스템(색·토큰) 유지, 레이아웃·계층만.
> 코딩은 사용자 진행. 본 절은 **순서·선결정·재사용 포인터**만 관리.

### 선결정 (코딩 전 확정)

| 항목             | 선택지                              | 권장             | 영향                                                                                  |
| ---------------- | ----------------------------------- | ---------------- | ------------------------------------------------------------------------------------- |
| P1 다크모드 범위 | (a) 라이트 전용 / (b) 다크 지원     | **(a)** KISS·YAGNI | D5·D6 범위 결정. (a)면 신규 코드만 토큰 사용, 기존 하드코딩 정리는 보류                |
| P2 푸터 톤       | (a) 순수 블랙 유지 / (b) 쿨다크 토큰 | (b) 팔레트 정합  | **주의: `bg-foreground`=순수 블랙이라 `bg-black`과 동일** — 톤 바꾸려면 토큰 신설 필수 |

### 작업 순서 (임팩트 + 의존성)

```
D0(전역 Toast·선행) → D1(공유 뷰어) → D3(카드) → D4(explore 헤더+공통 EmptyState) → D2(not-found, D4 재사용) → D5(스켈레톤) → D6(푸터, P1·P2 확정 후)
```

### D0 — 전역 Toast (D1 선행, 결정: 스토어 주입 `showToast(msg)`)

> 현재 `<Toast>`는 `page.tsx` 안에서만 렌더 → 뷰어 등 타 페이지에서 복사 피드백 불가. 자동소멸(`useAlert`, 1.5s)은 이미 있음 → 전역 마운트만 하면 됨.

- `systemStore.ts`: `toastMessage: ReactNode` + `showToast(msg)`(메시지+visible 동시) 추가. (`setToastVisible`는 `showToast`로 대체)
- `Toast.tsx`: `absolute`→`fixed bottom-6 left-1/2 -translate-x-1/2 z-50` + 토큰 색(흰박스 하드코딩 제거) + 트랜지션
- `GlobalToast`(신규 클라 래퍼): `useAlert` + `<Toast message={toastMessage}>` → `layout.tsx`에 `Footer` 옆 1회 마운트
- `page.tsx`: 로컬 `<Toast>`·메시지 제거. `clip.tsx`: `setToastVisible(true)`→`showToast(<체크아이콘 메시지>)` 1줄
- 이후 D1 복사 버튼은 `showToast("링크 복사됨")` 1줄 — 로컬 `copied` 상태 불필요

### D1 — 공유 뷰어 `clipViewer.tsx` (결정: 복사 = 공유 페이지 링크)

> **결정(2026-06-29)**: 복사 버튼은 **원본 영상 URL이 아니라 공유 페이지 링크** `${origin}/clip/${id}`(= 현재 페이지 `window.location.href`)를 복사 → Snipcut 페이지 확산.
> 초안 커밋 `1d9cd9f`에서 제목 스타일·구간/길이·`showToast` 연결까지 완료. 아래는 남은 일.

- [x] **D1-a 복사 대상 교체**: `${window.location.origin}/clip/${clip.id}` 복사 (원본 URL→공유 링크).
- [x] **D1-b 복사 로직 DRY**: 공통 훅 `useCopyToast()` 추출(`features/video/hooks`) → `clip.tsx`·`clipViewer.tsx` 양쪽 호출. clip.tsx 중복 `handleCopyVideoLink` 제거, `handleShare`는 훅 호출로 정리.
- [x] **D1-c explore CTA**: `<Button asChild size="lg">` + `next/link` `/explore` (솔리드 primary, 하단 중앙).
- [x] **D1-d `range` 공백 버그**: 한 줄 `0:05 ~ 0:12`로 정리.
- [x] **D1-e 위계/토큰**: 메타데이터 `text-muted-foreground` · 복사 버튼 `variant="outline"`+라벨 · 플레이어 `rounded-xl border` 프레임 · `<hr>` 제거→`mt-12` 여백 · 간격 통일.

### 변경 주의 / 재사용 (DRY)

- 뷰어 링크 복사: **`clip.tsx`의 `handleCopyVideoLink`/`handleShare`(`${origin}/clip/${id}`) 재사용** — 공통 util로 추출 후 양쪽 호출 권장.
- 빈/에러/not-found: **공통 `EmptyState` 1개**로 explore 빈·에러 + D2 not-found 공유.
- `font-heading`은 현재 `var(--font-sans)`와 동일 → 제목은 `text-2xl font-semibold`면 충분(서체 차별화 아님).
- 하드코딩 hex/색 금지(디자인 시스템 계층 준수). `Player.tsx` 순수 UI 유지(props만).

### 체크리스트

- [x] D0: 전역 Toast — `systemStore.showToast`/`hideToast` · `Toast.tsx` 프롭+토큰 · `GlobalToast` 래퍼 layout 마운트 · `useAlert` 자동소멸 · `page.tsx`/`clip.tsx` 정리 (tsc 통과). 곁다리: heroicons 제거→lucide 통일
- [x] D1: `clipViewer.tsx` — 복사=공유링크(`${origin}/clip/${id}`) · 복사로직 공통 훅 `useCopyToast` 추출(clip.tsx 중복 제거) · explore CTA(`Button asChild`+Link) · 위계 정리(메타 muted·복사 outline·플레이어 프레임) · range 버그. (tsc 통과)
- [x] D3: `clipCard.tsx` — 하단 그라데이션(`from-black/70`)+blur 페이드(mask)+제목 `text-sm` 좌측 · 길이 배지(우상단) · hover `scale-[1.02]`+lift + 이미지 `scale-105`
- [x] D4: `explore/page.tsx` — h1 "둘러보기"+설명 · 빈/에러 → 공통 `EmptyState`(신규, `components/`). 빈=`Clapperboard`·에러=`TriangleAlert`
- [x] D2: 루트 `app/not-found.tsx` + `app/clip/[id]/not-found.tsx`(둘 다 신규) — `EmptyState` 재사용, 홈·explore CTA. (page.tsx `notFound()` 기존 배선 사용)
- [x] D5: `gridSkeleton.tsx` — `bg-gray-200`→`bg-muted`. (모바일 count 축소는 YAGNI 스킵)
- [x] D6: `footer.tsx` — **P2(b) 쿨다크 토큰**: globals.css `--footer`/`--footer-foreground`(oklch hue 255) 신설+`@theme` 노출 → `bg-footer text-footer-foreground`. P1=라이트전용이라 `.dark` 변형 없음
