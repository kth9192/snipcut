# 완료 이력

> 현대화 작업 완료 기록 — 현재 진행 작업은 `plan.md` 참조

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
| Phase A (백엔드/코어) | 공유 클립 인프라 + 휘발 정책 재설계 | 2026-06-23 | isPublic·videoId 스키마+인덱스, extractVideoId 정규화·백필·테스트, 로그아웃=세션종료/탈퇴 분리, TTL cron, 클립 GET·PATCH·public 목록 API (세부 아래) |
| SWR → React Query | 서버 상태 레이어 전환 | 2026-06-23 | `swrProvider`→`queryProvider`, `videoKeys` 키 팩토리 + 뮤테이션/쿼리 훅 통일. 커밋 `d4036e4` |
| Phase A (프론트) | 토글 UI·공유 뷰어·explore·privacy + Snipcut 리브랜딩 | 2026-06-29 | A-5~A-8 전체 완료 (세부 아래) |
| 공개 페이지 디자인 폴리시 | 공유 뷰어·카드·explore·not-found·푸터 정비 (D0~D6) | 2026-06-30 | 전역 Toast·lucide 통일·EmptyState·쿨다크 푸터 토큰 (세부 아래). 커밋 `1d9cd9f`·`5b11c1f`·`f68552f` |
| 편집 타임라인 인터랙션 | 재생 위치 세로선 + 루프 on/off + 엣지 프리뷰 시크 (Phase J 파생) | 2026-07-02 | `playhead-marker.tsx`·`switch.tsx` 신규, Player `loop` 게이트, Slider onChange `max-2초` seek. 커밋 `d4695c1` (세부 아래) |
| Phase J | 키보드 단축키 (i/o · ? 도움말 · Enter 저장) | 2026-07-02 | i/o 인아웃 · shift+? 도움말 모달 · 이름창 Enter 저장. `S` 전역키·`1`–`9` 클립로드 폐기. 커밋 `d4695c1`·`8438024` (세부 아래) |
| axios 401 인터셉터 | 세션 만료(401) 공통 처리 | 2026-07-02 | `lib/axios.ts` response 인터셉터: 토스트 + `authClient.signOut()` 수렴, `/auth` 제외·dedupe 플래그·`Promise.reject` 재던짐. refresh token 미도입(근거 `research.md` 인증·세션 전략). 커밋 `0382d9b` |
| API 에러 계약 통일 + 저장 피드백 | 에러 응답 `{ message }` 통일(ApiError) + 뮤테이션 onError 토스트 + saveClip 선검증 | 2026-07-06 | 라우트 5곳 통일, `toastApiError` 공통화, `mutateAsync`→`mutate`. 커밋 `a964ccd` (세부 아래) |
| 커스텀 플레이어 컨트롤 | controls off + 이벤트-거울 play/pause + Space/←→ 단축키 | 2026-07-06 | `isPlaying` Player 내부화·`onPlay`/`onPause` 동기화·pointer-events 오버레이·Space 재생/정지·←→ 시크·K-4 pause 게이트·autoplay-muted 복원·`o` 클램프 정합 (세부 아래) |
| 단축키 맥락 분리 | 편집키/재생키 분리 + 시크 구간 클램프 + 현재시간 리드아웃 | 2026-07-20 | `editable` 플래그(fail-closed)로 편집키 게이트, ←/→ `[currentMin, currentMax]` 클램프, `TimeReadout` 신규. 커밋 `1a36622` (세부 아래) |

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

---

## Phase A — 백엔드/코어 (세부, 확인 2026-06-23)

> 문서 갱신 없이 이미 구현돼 있던 분을 코드 확인 후 이관. 남은 프론트(A-7·A-8)는 `plan.md`.

| 단계 | 결과 | 위치 |
|------|------|------|
| A-0 | `isPublic`·`videoId`·인덱스 (U-3 force-reset 시 함께 반영) | `prisma/schema.prisma` |
| A-0b | `extractVideoId` 유틸 + `POST`에서 `videoId` 채움 + 백필 스크립트 + vitest 4건 통과 | `lib/youtube.ts`, `app/api/video/route.ts`, `scripts/backfill-videoid.ts`, `test/youtube.test.ts` |
| A-1 | 로그아웃 = `signOut`만(삭제 제거) → **logout 순서 리스크 해소** | `hooks/useSession.ts` |
| A-2 | "데이터 삭제하고 탈퇴" 버튼 + AlertDialog + `withdraw()` (로그아웃/탈퇴 분리) | `features/auth/components/Header.tsx` |
| A-3 | TTL cron(`isAnonymous`·공개클립 없음·30일 비활성) + `CRON_SECRET` + 매일 03:00 | `app/api/cron/cleanup/route.ts`, `vercel.json` |
| A-4 | `GET [id]`(공개만/404) · `PATCH [id]`(`isPublic`) · `GET public`(커서 페이지네이션·최신순) | `app/api/video/[id]/route.ts`, `app/api/video/public/route.ts` |
| A-5(부분) | 링크 복사 → `/clip/[id]` URL로 수정 | `features/video/components/clipList.tsx` |
| A-0c | 프론트 공통: `Video` 타입에 `videoId`/`isPublic` 추가, `extractVideoId` nocookie 호스트 지원, `thumbnailUrl(videoId)` 헬퍼(null→폴백은 컴포넌트 책임), next/image `i.ytimg.com` 허용 | `features/video/types/video.ts`, `lib/youtube.ts`, `next.config.ts` |

> **범위 제약**: 플레이리스트/비유튜브 = 범위 외 → `videoId` nullable + 컴포넌트 폴백, 능동 차단 안 함. (memory: `playlist-out-of-scope`)

---

## Phase A — 프론트: 토글 UI + 공유 뷰어 (2026-06-24)

| 단계 | 결과 | 위치 |
|------|------|------|
| A-5 | clipList → `Clip` 컴포넌트 분리. 삭제·공개토글을 `useMutation`+`invalidateQueries`(인라인)로. 공개 토글 = `Switch`(`checked={isPublic}` 제어, Globe/Lock 아이콘 대신 채택). 링크 복사 = **publish-on-share**(비공개면 `toggleClipPublic(id,true)` 먼저 → `mutate` per-call `onSuccess`에서 복사). 목록 스피너 `isLoading`만(refetch 깜빡임 제거) | `features/video/components/clip.tsx`, `clipList.tsx` |
| A-6 | `/clip/[id]` 서버 컴포넌트: Prisma `findFirst({isPublic:true})`→`notFound()`, `cache()`로 메타+페이지 조회 dedup, `generateMetadata` OG(제목·썸네일). 재생은 클라 래퍼 `clipViewer.tsx`(기존 `Player` 무수정 재사용) | `app/clip/[id]/page.tsx`, `features/video/components/clipViewer.tsx` |

> **결정**: 공개 기본값 = `false`(opt-in) 유지. 공유 액션이 publish 트리거 — `/clip/[id]`는 "공유 페이지"가 아니라 **공개 클립의 정규 상세 페이지**(공유는 입구 하나)로 본다. 라우트 키는 DB `id`(클립 1:1) — `videoId`는 nullable·비유일(원본 영상 1:N)이라 부적합.
> **잔여(소)**: 토글 자체엔 토스트 없음(복사만), `layout.tsx` `metadataBase` → `plan.md`. 전용 `not-found.tsx`는 D0~D6에서 완료. 로그아웃 방문자 레이아웃 분리는 A-7(/explore) 때 `(public)` 그룹으로.

---

## 디자인 — 메인 워크스페이스 정체성 (2026-06-24)

> 방향 결정: **집중 클리핑 워크스페이스(도구 우선)** + **Editorial 톤**. 레드 액센트는 유지(사용자 선호). 홈 포지셔닝 = 도구 우선, 피드-우선 아님(`product.md` Direction A).

| 영역 | 결과 | 커밋 |
|------|------|------|
| 레이아웃 | 메인 `page.tsx` **2단 워크스페이스**(좌 작업카드/우 목록 레일), 매직넘버(`mt-40` 등) 제거→간격 스케일, 이중 `<h1>` 정리, 여백 확대·하어라인 보더·소형 캡스 라벨 | `9e89566`+`5c7d330` |
| 팔레트 | 중립 표면 **쿨톤**(hue 255), 카드 화이트, 포커스 링 레드 정합(블루 잔재 제거), 쿨그레이 하드코딩(`#F3F5F8`) 제거→토큰 | `5c7d330` |
| 폰트 | **Pretendard** 자가호스팅(`next/font/local`, variable woff2 `app/fonts/`), Inter/Geist/Space Grotesk 제거, 한·영 단일 패밀리(weight로 위계) | `5c7d330` |
| 리브랜딩 | 이름 **Youtube-clipper** 통일(히어로·메타), 로고 `clip.png` 워드마크(가위 cut→클립), `Header.tsx`→`gnb.tsx` | `9e89566` |

> 기각: Friendly Clip 톤(라운드·섀도·모티프) 시도 후 revert — 정체성은 색 변경 대신 **타이포(Pretendard)+여백+하어라인**으로 확보.

---

## Phase A — 프론트: `/explore` 갤러리 (2026-06-29)

| 단계 | 결과 | 위치 |
|------|------|------|
| A-7 데이터 | `usePublicClipList` = `useInfiniteQuery`. fetcher `GET /video/public?cursor` → `{ result, nextCursor }`. `initialPageParam: null` + `getNextPageParam: (last) => last.nextCursor ?? undefined` (서버 `null`을 RQ 종료신호 `undefined`로 매핑 — JSON엔 undefined 없음 · RQ는 null을 유효 커서로 봄). 키 = 기존 `videoKeys.publicList()` | `features/video/api/video.ts` |
| A-7 카드 | `clipCard.tsx` 신규: 16:9 타일(`fill`+`object-cover`, `bg-black`), `thumbnailUrl(videoId)` null→폴백 SVG(카드 책임), `sizes` 3열 대응. 하단 **상시 오버레이**(이름 + **길이** `convertIndicatorFormat(endAt-startAt)`, `bg-black/50`+`backdrop-blur`). 카드 전체 `<Link href={/clip/${id}}>` | `features/video/components/clipCard.tsx` |
| A-7 페이지 | `"use client"`, `data.pages.flatMap` 평탄화, 4분기(로딩→스켈레톤 / 에러 / 빈→안내 / 정상→그리드). 중앙 컨테이너 `max-w-7xl mx-auto`, 3열 `grid-cols-1 sm:2 lg:3` | `app/explore/page.tsx` |
| A-7 더보기 | `hasNextPage && <Button variant=outline onClick={fetchNextPage} disabled={isFetchingNextPage}>` (무한스크롤 X, 버튼 — YAGNI) | `app/explore/page.tsx` |
| A-7 스켈레톤 | `GridSkeleton` 반응형화: `grid` 클래스 누락·`w-fullw-full` 오타 수정, 카드와 동일 `aspect-video`, 하드코딩 12 div → `Array.from(count).map` | `features/video/components/gridSkeleton.tsx` |

> **검증**: `tsc --noEmit` 통과.
> **카드 정보 결정**: 썸네일 + 이름 + **길이**(구간 대신 재생길이 채택). 디자인은 호버 토글 → **상시 오버레이**로 확정.
> **업로더 = 제외(프라이버시)**: 관계는 `Video.user`로 이미 존재하나, 공개 갤러리 신원(이름·아바타) 노출은 휘발/프라이버시 기조와 충돌 → 동의 UX·익명(`isAnonymous`) 처리·표시범위 결정 선행 필요. 기술 비용은 낮음(`include` 한 줄).
> **범위 밖(후속)**: 진입점 `/explore` 링크 = A-8 푸터/gnb. 첫 페이지 서버렌더(SEO) = MVP 이후.
> **deferral**: `(public)` 라우트 그룹 분리 미적용 — 평범 라우트 유지(A-6 잔여와 동일).

---

## Phase A — 프론트: `/privacy` + 푸터 + 리브랜딩 (2026-06-29)

| 단계 | 결과 | 위치 |
|------|------|------|
| A-8 처리방침 | `/privacy` 정적 서버 페이지(+`metadata`). 7개 섹션(운영방식·수집정보·이용목적·보관파기·제3자·문의·시행일), **실제 데이터 처리 기반**(IP/UA=`Session`, 30일 TTL, 공개클립 durable, 탈퇴 즉시삭제, YouTube 임베드 정책 고지). `max-w-3xl` 읽기 컬럼 + 수동 Tailwind(`@tailwindcss/typography` 미설치) | `app/privacy/page.tsx` |
| A-8 푸터 | `footer.tsx` 신규 + `layout.tsx` 마운트. © · 개인정보처리방침 · 문의(mailto). 다크 배경·하어라인, 반응형(모바일 세로 → 데스크탑 좌우 분배) | `components/footer.tsx`, `app/layout.tsx` |
| 진입점 | gnb에 **둘러보기 → `/explore`** 링크 추가(A-7에서 미뤄둔 진입점 해소). 푸터 아닌 **상시 header**로 결정 | `components/gnb.tsx` |
| 리브랜딩 | **Youtube-clipper → Snipcut**. 상표 리스크 회피(브랜드명에 YouTube/Tube 미사용, 유튜브는 태그라인 설명만). 로고 이미지(`clip.png`) → **Pretendard 텍스트 워드마크**(정체성=타이포 우선과 정합). gnb·홈 히어로(`sr-only h1`→가시 h1)·footer ©·메타 title 일괄 교체, `clip.png` 미사용화. **인라인 SVG 마크**(`brandMark.tsx`: 구간 브래킷 `[ ]` + 레드 재생 삼각형, `fill-primary`) 워드마크 옆 추가 + **파비콘 교체**(`app/icon.svg` 파일 컨벤션, 구 `favicon.ico`·메타 `icons` 제거) | `components/gnb.tsx`, `app/page.tsx`, `components/footer.tsx`, `app/layout.tsx`, `components/brandMark.tsx`, `app/icon.svg` |

> **검증**: `tsc --noEmit` 통과.
> **공간 처리 결정**: gnb `mb-10`(헤더 마진) 제거 → **각 페이지 main이 자기 패딩(`px-4 py-16`) 책임**. explore·clipViewer main 패딩 신규.
> **이걸로 Phase A 프론트 전체 완료**(A-0c·A-5·A-6·A-7·A-8). 다음은 Phase J.
> **상표 판단**: 변호사 자문 아님. 포트폴리오 비상업 기준 — 브랜드명에서 유튜브 제거가 안전. 정확한 상표/도메인 중복은 별도 확인 권장.

---

## 공개 페이지 디자인 폴리시 — D0~D6 (2026-06-30)

> 근거: 앱 스크린샷 검증(2026-06-29) — 메인은 완성도 높아 손 안 댐, **공개 얼굴(공유 뷰어·explore·카드)이 허전**해 정비. 디자인 시스템(색·토큰) 유지, 레이아웃·계층만. 선결정 확정: **P1 = 라이트 전용** · **P2 = 쿨다크 푸터 토큰 신설**.

| 단계 | 결과 | 위치 |
|------|------|------|
| D0 | 전역 Toast: `systemStore` `showToast`/`hideToast`/`reset` + `toastMsg`(`setToastVisible` 제거). `Toast` 프롭+토큰색(`bg-card`)+`fixed` 하단중앙. `GlobalToast` 래퍼 layout 1회 마운트, `page.tsx` 로컬 Toast 제거. 곁다리: heroicons 제거 → lucide 통일(`@heroicons/react` 삭제) | `stores/systemStore.ts`, `components/Toast.tsx`·`globalToast.tsx`, `app/layout.tsx`·`page.tsx` |
| D1 | 공유 뷰어 `clipViewer.tsx`: 복사 대상 = **공유 페이지 링크**(`${origin}/clip/${id}`). 복사 로직 공통 훅 `useCopyToast` 추출(`clip.tsx` 중복 제거). explore CTA(`Button asChild`+`next/link`). 위계 정리(메타 muted·복사 outline·플레이어 `rounded-xl` 프레임·`hr`→여백)·range 공백버그 | `features/video/components/clipViewer.tsx`·`clip.tsx`, `features/video/hooks/useCopyToast.tsx` |
| D3 | 카드 `clipCard.tsx`: 하단 그라데이션(`from-black/70`)+blur 페이드(mask)·제목 좌측 `text-sm`·길이 배지(우상단)·hover `scale-[1.02]`+lift+이미지 줌 | `features/video/components/clipCard.tsx` |
| D4 | explore 헤더(h1 "둘러보기"+설명) + 공통 `EmptyState` 신설(빈=`Clapperboard`·에러=`TriangleAlert`) 연결 | `app/explore/page.tsx`, `components/emptyState.tsx` |
| D2 | not-found: 루트 `app/not-found.tsx` + `app/clip/[id]/not-found.tsx`. `EmptyState` 재사용, 홈·둘러보기 CTA | `app/not-found.tsx`, `app/clip/[id]/not-found.tsx` |
| D5 | 스켈레톤 토큰화 `bg-gray-200` → `bg-muted` | `features/video/components/gridSkeleton.tsx` |
| D6 | 푸터 쿨다크 토큰: globals.css `--footer`/`--footer-foreground`(oklch hue 255) 신설 + `@theme` 노출 → `bg-footer text-footer-foreground`. P1=라이트전용이라 `.dark` 변형 없음 | `app/globals.css`, `components/footer.tsx` |

> **검증**: `tsc --noEmit` 통과. 코딩 주체는 사용자, `plan.md`는 순서·선결정·재사용 포인터만 관리했음.
> **DRY 결과**: 링크 복사 = `useCopyToast` 1곳, 빈/에러/not-found = `EmptyState` 1곳으로 통일.

---

## 편집 타임라인 인터랙션 (2026-07-02)

> Phase J `i`/`o` 테스트하려니 "지금 재생 위치"가 화면에 없음(탐색바 range는 자른 구간만 표시) → 재생 위치 표시 + 구간 확인 UX 파생. 코딩 주체는 사용자, 설계·리뷰는 대화로.

| 항목 | 결과 | 위치 |
|------|------|------|
| 세로선(playhead) | rAF로 `playerRef.currentTime` 읽어 트랙 위 위치 표시. leaf 컴포넌트 로컬 state라 store/page 리렌더 안 침 | `features/video/components/playhead-marker.tsx` 신규 |
| 루프 on/off | shadcn `Switch` 토글 → Player `loop` prop 게이트. OFF면 구간 밖 자유 탐색(가둠 해제), 바 채움색 빨강↔회색 상태표시. radix-ui 단일패키지라 별도 설치 없음 | `components/ui/switch.tsx` 신규, `player.tsx`·`slider.tsx`·`app/page.tsx` |
| 엣지 프리뷰 시크 | 오른쪽 thumb 드래그 시 `max-2초`로 seek(Slider `onChange`). min은 `currentMin` effect가 담당 | `app/page.tsx`, `features/video/components/player.tsx` |
| i/o 가드 | `time !== undefined`로 t=0 허용 + 범위 교차 방지(`i`: `<max`, `o`: `>min`) | `features/video/hooks/use-video-hotkeys.ts` |

> **변경 금지 / 주의** (memory: `video-timeline-interaction-model`)
> - **세로선은 표시 전용** — 클릭/드래그 seek 금지. react-range 트랙 기본 제스처("트랙 클릭 = 가까운 thumb 이동")와 충돌. 탐색은 유튜브 네이티브 컨트롤에 위임.
> - **Player `loop` 기본값 `true` 유지** — `clipViewer.tsx`는 `loop` 미주입이라 기본 true라야 공유 클립 반복 유지(false면 공유페이지 반복 깨짐).
> - **max 프리뷰 시크는 `onChange`에만** — `currentMax` effect로 옮기면 `o` 핫키에 2초 되감김 딸려감. `-2초`는 `currentTime >= max` 즉시 루프 바운스 회피.
>
> **잔여**: 없음 — `i`/`o` 핸들러 `console.log` 디버그는 Phase J 마무리(2026-07-02) 때 제거 완료.

---

## Phase J — 키보드 단축키 (2026-07-02)

> 전략: `product.md` Direction J. DB 변경 없음. `react-hotkeys-hook` + 도움말 모달. 코딩 주체는 사용자, 설계·리뷰는 대화로.
> 커밋: `d4695c1`(i/o·`?` 도움말) → `8438024`(Enter 저장 전환·`console.log` 정리·`S`/`1`–`9` 범위 결정).

| 키 | 동작 | 위치 |
|----|------|------|
| `i` / `o` | 현재 재생 지점 → 구간 in/out. 범위 가드(`i`:`<max`, `o`:`>min`) + t=0 허용(`time !== undefined`) | `features/video/hooks/use-video-hotkeys.ts` |
| `Enter` | 클립 저장(이름 입력창 포커스 중) → `saveClip(nameRef.current)` | `app/page.tsx` (name input `onKeyDown`) |
| `shift+?` | 단축키 도움말 모달(shadcn `Dialog`) | `shortcut-help-dialog.tsx`, `app/page.tsx` |

**J-1 playerRef 리프트**: `playerRef` = optional prop, Player 내부 `playerRef ?? internalPlayerRef` fallback. `page.tsx`만 주입, `clipViewer.tsx`는 미주입(내부 ref로 구간 루프). → Player 순수 UI 유지.

**J-2 훅 배선**: `useHotkeys`로 `i`/`o`(playerRef currentTime → `setCurrentMin/Max`) 연결. 입력 필드 포커스 시 비활성(`enableOnFormTags` off).

**J-3 도움말**: `?`(=`shift+slash`)로 모달 토글. 기호 키는 `react-hotkeys-hook` `event.code` 함정(`/`=`"slash"`)이라 `shift+slash`로 매핑.

> **설계 결정 (2026-07-02)**
> - **저장은 `S` 전역키 대신 이름 입력창 `Enter`**: 저장은 이름(파라미터)이 필요한 신중한 동작이고, 훅이 폼 포커스 시 비활성이라 "이름 입력 → 블러 → S" 흐름이 부자연스러움. 이름 바로 옆 Enter가 자연스럽고 discoverable(도움말에도 명시).
> - **`1`–`9` 클립 로드 = 범위 제외**: 인덱스가 불투명(카드에 번호 표기 필요)하고 최신순 목록이라 순서 가변. 로드는 클립 카드 클릭으로 충분(YAGNI).
> - **키 확정 근거**: `i`/`o`는 영상편집 관례(in/out, Premiere·DaVinci). `shift+s`는 `S`와 니모닉 충돌로 폐기.
> - **`Space`(재생/정지) 드롭**: YouTube iframe 네이티브 단축키가 이미 처리 → Player `playing` 상태 리프트 불필요(KISS).
> - **`i`/`o` = ref 리프트(방식 B)**: store 매 프레임 write(리렌더 낭비)·imperative handle 대신 playerRef를 page로 리프트해 눌린 순간에만 읽음.
> - **후속(보류)**: J-4 사용자 커스텀 바인딩 — 데모 불필요.

---

## API 에러 응답 계약 통일 + 저장·뮤테이션 실패 피드백 (2026-07-06)

> 배경: zod 검증(커밋 `edd27b6`)으로 400이 실제로 나가는데 에러 응답 형태가 라우트마다 제각각(`result`/`error` 키 혼용, 문자열/객체 혼재, 오타 `sessison`, 500 대소문자)이라 클라가 못 읽음 + `useUploadClip`에 `onError` 부재로 저장 400이 **조용히 실패**. 코딩 주체는 사용자, 설계·리뷰는 대화로. 커밋 `a964ccd`.

### 1) 서버 — 에러 계약 통일

| 항목 | 결과 | 위치 |
|------|------|------|
| 헬퍼 | `ApiError(message, status, fieldErrors?)` → `NextResponse.json({ message, ...(fieldErrors && { fieldErrors }) }, { status })` + 계약 타입 `ApiErrorBody` export | `lib/api.ts` 신규 |
| 라우트 5곳 | 에러 응답 `{ message }`로 통일 (`result`/`error` 혼용 정리 · `sessison` 오타 수정 · 500 대소문자 통일 · `auth/clean` `throw error`→JSON 500 · 검증 400 = `z.flattenError(err).fieldErrors`) | `app/api/video/route.ts`·`[id]`·`public`·`auth/clean`·`cron/cleanup` |

> **범위 밖**: 성공 응답 형태(`{data}`·`{result}`·`{success:true}`) 통일은 미착수 — 별도 큰 건.

### 2) 클라 — 저장·뮤테이션 실패 피드백

| 항목 | 결과 | 위치 |
|------|------|------|
| 공통 헬퍼 | `toastApiError(fallback)`: 401은 axios 인터셉터가 전역 처리하므로 skip, 그 외 `error.response.data.message ?? fallback` 토스트 | `features/video/api/video.ts` |
| 뮤테이션 3종 | `useUploadClip`·`useRemoveClip`·`useToggleClipPublic`에 `useMutation<AxiosResponse, AxiosError<ApiErrorBody>, TVars>` 제네릭 + `onError: toastApiError(...)` | `features/video/api/video.ts` |
| 쿼리 제외 | `useVideoClipList`·`usePublicClipList`는 RQ v5에서 `onError` 제거 → 미적용(인터셉터 + 컴포넌트 `error` state가 담당) | — |
| 선검증 | `saveClip`에 `videoRequestSchema.safeParse`(첫 실패 필드→한국어 토스트) + `mutateAsync`→`mutate`로 unhandled rejection 제거 | `features/video/hooks/useVideoControl.ts` |

> **검증**: `tsc --noEmit` + `eslint .` 통과. (검증 중 `eslint .`가 죽는 문제 발견 → 원인은 `typescript@7.0.1-rc`(네이티브 tsgo 포트)라 typescript-eslint가 classic JS API를 못 찾음. `typescript`를 classic `6.0.3`으로 되돌려 해소 — tsc·eslint 모두 정상. 커밋 별도.)
> **2단 방어**: 흔한 케이스(빈 이름 등)는 선검증이 왕복 없이 차단, 서버 검증/경합/500은 `onError` 토스트가 수신.

---

## 커스텀 플레이어 컨트롤 — iframe 포커스 트랩 제거 (2026-07-06)

> Phase J 후속. `controls={false}`로 YT 네이티브 컨트롤을 없애 iframe 포커스 트랩을 제거하고, 재생상태를 controlled prop → **imperative `ref` + 이벤트-거울**로 전환. 코딩 = 모델·사용자 공동, 설계·리뷰는 대화로. 배경·선결정 원본은 plan 이력(git) 참조.

| 단계 | 결과 | 위치 |
|------|------|------|
| K-1 이벤트-거울 | `isPlaying`을 page → **Player 내부 state로 이동**. 구동=`el.paused ? el.play().catch() : el.pause()`(imperative), 아이콘 state=`onPlay`/`onPause`가 채우는 거울. `playing` prop 제거(uncontrolled), `controls={false}`+`pointer-events:none`+투명 오버레이(클릭 토글) 유지. 진실=요소 하나라 YT 내부 정지에도 아이콘 정합 | `features/video/components/player.tsx`, `app/page.tsx` |
| 버그픽스 | `page.tsx`의 잘못된 `import { ref } from "node:process"` 제거(자동 import 오염) | `app/page.tsx` |
| K-2 포커스 검증 | 영상/컨트롤 조작 후에도 `i`/`o` 작동 — 오버레이·버튼이 부모라 포커스가 iframe에 안 넘어감. 브라우저 수동 확인 완료 | — |
| K-3 Space | `controls` off로 YT가 못 먹는 Space를 훅으로 복원(`preventDefault`+ref 토글) + 도움말 모달 항목 | `features/video/hooks/use-video-hotkeys.ts`, `features/video/components/shortcut-help-dialog.tsx` |
| ←/→ 시크 | 도움말에만 있고 미구현이던 ←/→(10초 뒤로/앞으로) 실제 구현. `[0, duration]` 클램프 + duration 준비 전 가드 | `features/video/hooks/use-video-hotkeys.ts` |
| K-4 루프 게이트 | 250ms 폴링 루프백 조건에 `!el.paused` 추가 → 정지 중엔 시작점 되감김 안 함(구간 끝 프레임 정지관찰·정지 탐색 가능) | `features/video/components/player.tsx` |
| autoplay-muted 복원 | 선결정 #5 복원. `autoPlay` 속성은 YT iframe 준비 race로 초기 마운트 시 불안정(특히 공유뷰어=제스처 없는 마운트) → 속성 제거하고 폴링 readiness("최초 1회" 블록, `el.duration` 확인 후)에서 `el.play()` 명령형 호출로 안정화(seek 직후 play `AbortError`는 `.catch`로 흡수). muted라 정책 통과 | `features/video/components/player.tsx` |
| o 클램프 정합 | `o` 단축키 seek를 슬라이더와 동일하게 `Math.max(currentMin, currentTime - 2)`로 클램프 → 짧은 구간에서도 시작점 이전으로 안 내려감 | `features/video/hooks/use-video-hotkeys.ts` |

> **검증**: `tsc --noEmit` + `eslint` 통과. play/pause 이벤트 실동작은 브라우저 확인(정상).
> **결정**: mute는 이벤트동기화 없이 controlled prop 유지 — controls off라 우리 버튼 외 mute 변경 경로가 없어 desync 불가(YAGNI).
> **회고(rules R4)**: 선결정 #1·#5가 ✅였으나 코드는 controlled prop·무autoplay로 이탈해 있었음(진척 점검 때 코드 대조로 발견) → #1=이벤트-거울, #5=autoplay-muted 복원으로 정합.
> **autoplay 안정화**: `autoPlay` 속성(선언형·one-shot)은 YT iframe 준비 race로 초기 마운트 시 불안정 → readiness 확인 후 imperative `el.play()`로 전환.

---

## 단축키 맥락 분리 + 시크 클램프 + 현재시간 리드아웃 (2026-07-20)

> 커스텀 플레이어 후속. 훅이 편집키(`i`·`o`·←·→)와 재생키(`space`)를 한 덩어리로 묶어 뷰어에도 통째 마운트되던 문제 해소. 뷰어에선 `currentMin/Max`(store)가 미충전(`0/0`)이라 `o`가 재생위치를 2초 튀게 하는 잠복버그가 있었음. 커밋 `1a36622`.

| 항목 | 결과 | 위치 |
|------|------|------|
| 맥락 플래그 | `editable?: boolean` 주입(능력 기준, 기본 `false`=**fail-closed**). 편집키 4종 early-return 게이트, `space`는 공용 | `features/video/hooks/use-video-hotkeys.ts` |
| 호출부 | 편집 페이지 = `editable: true` opt-in, 뷰어 = 생략(off). dead `loop` prop 제거 | `app/page.tsx`, `features/video/components/clipViewer.tsx` |
| 시크 클램프 | ←/→ 시크를 `[currentMin, currentMax]`로 좌우 대칭 클램프 | `features/video/hooks/use-video-hotkeys.ts` |
| 현재시간 리드아웃 | `현재 / 구간끝` 표시(편집 페이지만). 250ms 폴링 격리 컴포넌트 + `convertIndicatorFormat` 재사용 | `features/video/components/time-readout.tsx` |

> **검증**: `tsc --noEmit` + `eslint` 통과. 브라우저 수동 확인 완료(2026-07-20) — 뷰어에서 `i`/`o`/←/→ 무반응·`space` 정상, 편집 페이지 클램프·`o` 튐 없음·리드아웃 갱신 정상.
> **회고(rules R5)**: 여러 맥락에 마운트되는 훅의 암묵적 store 전제 → 필요한 능력은 명시 주입, 정책 플래그 기본값은 fail-closed.
> **보류**: 슬라이더 썸 포커스 + ←/→ 동시발화 엣지 — 필요 시 재개(YAGNI).
