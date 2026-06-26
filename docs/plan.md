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
| 토글 UI         | `Switch`(제어형)             | A-5 실제 채택 (아이콘 Button 안 씀)   |
| 비공개 링크복사 | **publish-on-share**         | 복사 시 공개 전환(A-5 실제, disabled 대체) |
| /explore 페이징 | "더 보기" 버튼               | 무한스크롤 과함(YAGNI)        |
| 썸네일          | next/image + `i.ytimg.com`   | OG·그리드 공용                |

### A-0c. 공통 선행 ✅ 완료 → `done.md`

> 타입 확장 · `extractVideoId` nocookie 수정 · `thumbnailUrl` 헬퍼 · next/image `i.ytimg.com` 완료.
> **범위 제약(유지)**: 플레이리스트/비유튜브 = 범위 외 → `videoId` nullable, 폴백은 **호출 컴포넌트 책임**(A-6 OG 비움 / A-7 카드 플레이스박스). 상세 `done.md` · memory.

### A-5. 공개/비공개 토글 UI ✅ 완료 → `done.md`

> 잔여(소): 토글 자체엔 토스트 없음(복사만).

### A-6. `/clip/[id]` 공유 페이지 ✅ 완료 → `done.md`

> 잔여(소): `layout.tsx` `metadataBase`, 전용 `not-found.tsx`.
> **deferral**: `(public)` 라우트 그룹 분리는 추후(별도) — A-7도 평범 라우트 우선.

### A-7. `/explore` 갤러리 (`app/explore/page.tsx`) ← 진행 중

> API 확정: `GET /api/video/public?cursor=<id>` → `{ result: Video[], nextCursor: number|null }` (id desc, 20/page). 썸네일 도메인 `i.ytimg.com` 이미 허용(A-0c).

- **0. 라우트 그룹**: `app/explore/page.tsx` 평범한 라우트로 먼저. `(public)` 그룹 분리는 추후(파일 이동 리스크 회피).
- **1. 데이터 레이어** (`features/video/api/video.ts`): `PUBLIC_CLIP_LIST_KEY` + fetcher(`/video/public`, `params: cursor != null ? {cursor} : undefined`) + `usePublicClipList` = `useInfiniteQuery`. ⚠️ `getNextPageParam: (last) => last.nextCursor ?? undefined` (null→undefined 매핑).
- **2. 페이지** (`"use client"`): `data.pages.flatMap(p => p.result)` 평탄화. 분기 로딩→스켈레톤 / 빈→"공개 클립 없음" / 정상→그리드.
- **3. 카드** (`features/video/components/clipCard.tsx` 신규): `<Link href={/clip/${id}}>` + 썸네일(`thumbnailUrl(videoId)`, null이면 폴백 `fullback_video_thumbnail_placeholder.svg`) + 이름 + 구간(`convertIndicatorFormat`).
- **4. 스켈레톤 + 더보기**: `animate-pulse` 카드 N개 / `hasNextPage && <Button onClick={fetchNextPage} disabled={isFetchingNextPage}>더 보기</Button>`.
- **5. 그리드 + 진입점**: `grid-cols-1 sm:2 lg:3 gap-4`. `/explore` 링크는 A-8 푸터에서.
- 빌드 순서: **1(훅) → 3(카드) → 2(조립) → 4**. SEO 서버렌더는 후속(MVP는 client).

### A-8. 개인정보처리방침 (`app/privacy/page.tsx`) + 푸터 (`layout.tsx`)

- 정적 페이지: 익명 운영(이메일·실명 미수집), 수집 항목(세션 IP/UA·저장 클립), 공개 클립 보존, 보관기간(30일 비활성 정리), 파기(탈퇴 버튼), 제3자 제공 없음, 문의 `kth9193@gmail.com`.
- **푸터 신설**(현재 없음): `layout.tsx`에 미니 푸터 → `/privacy`·`/explore` 링크.

### 구현 순서 (잔여)

```
A-0c ✅ → A-5 ✅ → A-6 ✅ → A-7 (/explore) ←진행 → A-8 (/privacy + 푸터)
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
