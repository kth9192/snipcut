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
| Phase P | 데모 배포 (Vercel) | 2026-07-20 | 마이그레이션 베이스라인 `0_init` + `build`에 `migrate deploy` 연결, `lang="ko"`, Vercel 기본 도메인 배포·정상 작동 확인. 스모크 2/3 통과, cron 401만 미검증 (세부 아래) |
| 배포 검증 UX 결함 V-1·V-2 | 공개 토글 낙관적 갱신 + SNS 공유 카드 메타데이터 보강 | 2026-07-20 | `useToggleClipPublic` onMutate/onError/onSettled 낙관적 갱신, 루트+클립 `openGraph`·`twitter` 보강, `ogThumbnail` maxres 폴백. 렌더 태그 실측 검증 (세부 아래) |
| V-3 즉시 개선 | 뷰어에 원본 영상 링크 + 생성일 표시 | 2026-07-20 | `watchUrl()`(시작 지점 `t=` 딥링크)·`formatClipDate()`(타임존 고정) 신규, 「YouTube에서 원본 보기」 추가. 마이그레이션 없음 (세부 아래) |
| API 성공 응답 봉투 통일 | 성공 응답을 `ApiResponse<T>={result,meta?}`로 정렬(에러는 기존 HTTP status+ApiError) | 2026-07-22 | 라우트 4곳·`video.ts` 캐시·`lib/api` 타입. 판별 유니온 기각. 커밋 `3b83c18` (세부 아래) |
| Phase G — G-1b·G-2 | 닉네임 편집(`/settings`) + 작성자 API(`user{id,name}`) | 2026-07-22 | `nicknameForm`·`CuratorAvatar`·GNB 진입 링크, `PublicClip extends Video` 타입 분리. 브라우저·실서버 검증. 커밋 `2f1db3e`·`f41be2a` (세부 아래) |
| Phase G — G-3 | 도착지 프로필 `/curator/[id]` 서버 컴포넌트 전환 + bio 데이터 계층 | 2026-07-24 | `generateMetadata`(0클립 `noindex`)·서버 `_count`·`notFound`, `User.description` 마이그레이션. 커밋 `447bec7`·`2e3f644` (세부 아래) |
| Phase G — G-1a | 익명 기본 닉네임 자동생성 + 표시-시점 폴백 폐기 | 2026-07-28 | `generateName`으로 `Anonymous {4자리}`, `DEFAULT_ANON_NAME`·`hasNickname` 삭제. 크로스임포트 제약이 상수 소멸로 함께 해소. 브라우저 검증 (세부 아래) |
| Phase G — G-4 | 통로 연결 — 카드·뷰어 작성자 링크 + OG 작성자명 | 2026-07-28 | prop 타입 `Video`→`PublicClip` 상향, `showAuthor` 플래그(프로필에선 off), OG description에 작성자명 선두 배치 (세부 아래) |
| Phase G — G-5 | bio 편집 경로 — `inferAdditionalFields` + 프로필 폼 통합 | 2026-07-31 | `required:false` 보정, 닉네임 폼을 `profileForm`으로 통합(저장 1회), bio 160자. 브라우저 왕복 검증 (세부 아래) |
| Phase G — 잔재 정리 | 죽은 데이터 경로 삭제 + 프로필 목록 「더보기」·상태 화면 | 2026-07-31 · 08-03 | 라우트·훅·키팩토리·DTO 파서 제거(타입만 존치), `fetchNextPage`+`EmptyState`+error 분기. **→ Phase G 종료** (세부 아래) |
| 기본 탐색 — 제목 검색 | `/explore` 서버 컴포넌트 전환 + GET 폼 검색 | 2026-08-05 | 타이프어헤드·라이브 검색·폼 라이브러리 3건 기각, 정렬은 커서 제약으로 범위 밖. 브라우저 확인 잔여 → `plan.md` (세부 아래) |
| Phase R | 계정 승격 (익명 → Google) | 2026-08-06 | `/terms` 신규 + 처리방침 개정 → 구글 콘솔 → `socialProviders`+`onLinkAccount`+브랜드 버튼 → 프로덕션 DB 실측 검증. 스키마 변경 0. 기각 5건 (세부 아래) |
| 내 프로필 재구성 | `/settings` → `/me` (계정·프로필·내 클립 3섹션) | 2026-08-13 | 이사 중 **가드가 두 번 어긋났다**(둘 다 코드 리뷰로 잡음). 디자인은 Hallmark 스킬로 재조판 — 컨테이너 언어 3종 → 하어라인 1종. 브라우저 검증 7항목 (세부 아래) |
| B-0 익명 이탈 경로 | 익명에게서 로그아웃을 걷고 「나가기」(=탈퇴) 하나로 통합 + 세션 30일 | 2026-08-14 | 북마크 선행. **착수 전 합의를 두 번 뒤집었고 둘 다 옳았다.** 문서 위생 검사를 훅으로 승격 (세부 아래) |
| Phase B | 북마크 (B-1 스키마 · B-2 승격 이관 · B-3 API · B-4 UI) | 2026-08-19 | 좋아요와 **같은 모양인데 카운터가 없어** 절반이 사라진 Phase. 응답 타입 정본이 인터페이스 → zod로 옮겨갔고, 그 계기는 손으로 옮겨 적다 필드를 빠뜨린 것이다. 기각 7건 · 검증 3라운드 (세부 아래) |
| 디자인 시스템 — 언어를 정했다 | `design.md` 신규 + 토큰 라이트 전환 + 색 리터럴 17곳 토큰 이관 | 2026-08-26 | 「hallmark 효용이 확인 안 된다」의 답은 **적용된 적이 없다**였다. 스킬 3종을 같은 화면으로 비교해 방향을 골랐고, **다크로 갔다가 라이트로 되돌아왔다.** 기각 6건 · 대비 결함 2건 실측 (세부 아래) |
| 디자인 시스템 — 검사를 기계로 옮겼다 | `scripts/design-check.mjs` 신규 + 훅 등록 + 배선 잔여 5건 | 2026-08-26 | hallmark를 걷자 `hallmark audit`이 같이 나간 자리를 저장소 안 검사로 **승급**했다. **13건 → 0건.** 처방이 문서와 반대였던 게 하나(`--font-mono`) (세부 아래) |
| 팔레트 전환의 잔여 | `slider.tsx` 토큰 이관(예외 4곳 → 3곳) · OG sRGB 동기화 | 2026-08-26 | 몇 주 묵은 **미검증 가설이 확정됐다** — `react-range`는 색을 파싱하지 않는다. 대신 **mono가 무배선**이라는 새 결함이 나왔고 `rules.md` R21로 승격 (세부 아래) |
| 항상 프레임 (①c) | 크롬을 영상 밖으로 — 프레임 격자 3행 + `--stage` 토큰 + 영상 전체가 재생 토글 | 2026-08-31 | 사용자가 **레이아웃 스펙을 문서로 써 와** 방향이 갈렸다. 덮기·`aspect-*`·absolute 오버레이·세로 볼륨 **4안 기각**. `min-h-fit`을 헤드리스로 실측. 「초록불인데 화면만 틀림」이 하루 다섯 번 → **R23** (세부 아래) |
| 계측 주석 (②) | 클립이 원본의 어디를 얼마나 잘랐는지 화면이 말하게 — 막대=비율 · 텍스트=규모 | 2026-09-01 | 자리를 **스테이지 카드 밖**으로 냈다(오버레이 기각 사유를 실물로 회수). `duration Int?` 마이그레이션 + 시드 백필. 기각 4건 (세부 아래) |
| 피드 뼈대 ⓐ | `/clip/[id]`가 넘기면 다음 클립이 나오는 스냅 피드가 됐다 | 2026-09-02 | **`shouldPlay`는 ±0의 것이 아니라 ±1의 것**이었다. `player.tsx` diff 0이 두 번째로 지켜져 「크롬은 바깥, `Player`는 엔진」이 우연이 아님이 확인됐다 (세부 아래) |
| `/explore` 피드 전환을 안 샀다 | 실물을 보고 형식 확정 — 그리드 유지, 피드는 `/clip/[id]` 전용 | 2026-09-03 | 브라우저 확인 넷 통과 → **thrash 방어·세로 볼륨 레일 동시 기각.** 대신 짧은 화면 필름 결함이 나왔다(임계 **814px** — 1366×768 노트북이 들어간다) (세부 아래) |
| 🏁 발견 표면 종료 | mono 배선(④) + 남은 확인 둘 + 계측 주석 띄어쓰기 | 2026-09-03 | **확인 둘이 화면 아닌 곳에서 닫혔다** — 한글 폴백은 폭 실측, 홈 볼륨은 라이브러리 소스(`?? 1`). 그 확인이 **문서 넷과 어긋난 코드**를 드러냈다 (세부 아래) |
| 시간이 보이게 됐다 | 상세 재생 시간 라벨 · 탐색 중 시간 배지 · `font-mono` → `tabular-nums` | 2026-09-07 | **나흘 전 `design.md`에 세운 규칙을 뒤집었다** — 09-03이 던진 물음이 절반이었다. 새 state·폴러 0개, 리렌더 0회 (세부 아래) |
| 🏁 GNB·탐색 IA + `/me` 구조 | `/me` 레일 넷 제거 → GNB 아바타 드롭다운 · 네 페이지가 각자 h1 | 2026-09-04 · 검증 09-07 | **계획서 트리를 두 곳에서 안 따랐고 둘 다 맞았다.** 익명 계정을 만들어 검증하고 **「나가기」로 그 계정을 지워 정리**했다 — 미검증 다섯이 전부 닫혔다 (세부 아래) |
| 🏁 모바일 GNB | `md` 미만에서 GNB가 오른쪽 시트로 접힌다(K-1~K-5) | 2026-09-07~08 | 375px 오버플로 **553 → 0**. 도중에 **`cn` 이관**이 튀어나왔고, **해시 착지를 되돌리던 결함**을 잡아 **R25**가 섰다 (세부 아래) |

---

## 디자인 시스템 — 검사 기계화 (2026-08-26)

**왜 스킬이 아니라 저장소인가** — hallmark 제거(`366baa4`)로 `hallmark audit`이 동반 소멸했다. 스킬에 매달린 검사기는 스킬을 지우는 순간 같이 죽는다. AGENTS.md 「기계로 강제할 수 있는 규칙은 문서가 아니라 린트·테스트로 옮긴다」 — **대체가 아니라 승급**이다.

**순서가 결론이었다** — 검사기를 먼저 만들어 **13건**(A 11 · B 1 · C2 1)을 보고 → 배선을 걷어 0건으로 만들고 → **그때** 훅에 등록했다. 반대로 하면(배선 먼저) 검사기가 **반증 데이터 없이** 태어나 R15에 걸린다.

**반증 실행 — R15가 요구한 절차**

- 착수 시점에 C1·D가 **0건**이었다. C1은 `--primary` 값을 흔들어, D는 임시 파일에 `text-red-500`·hex를 심어 빨간불을 확인하고 되돌렸다
- 0건이 된 뒤 **프리티어가 `design.md`를 통째로 재정렬**했다. 포맷이 바뀌면 정규식이 조용히 눈이 멀 수 있어 **A·B·C1·C2·D 다섯을 전부 다시 반증**했다. 전부 물었다
- ⚠️ **교훈** — 0건인 검사는 「맞아서 초록」인지 「틀려서 초록」인지 구분이 안 된다. **문서 형식을 손볼 때마다 같은 확인이 필요하다**

**틀린 판정 셋 — 문서가 코드보다 낡아 있었다**

| 문서가 적어둔 것 | 실측 |
|---|---|
| `--font-mono`의 처방은 「서체를 고르는 것이지 별칭을 지우는 게 아니다」 | **지우는 게 맞았다.** 자기참조가 Tailwind v4 기본 스택을 *가리고* 있었을 뿐이다 |
| `font-heading` 이관 대상 3곳 | 호출부는 **8곳**, 그중 `display` 이관 적격은 **2곳**뿐 |
| `dark:` 24개 | **23개** |

**기각 — 무효 별칭 검사의 첫 규칙**

「`@theme inline`의 자기참조(`--x: var(--x)`)를 실패로」는 **기각했다.** `--font-sans: var(--font-sans)`도 자기참조인데 `app/layout.tsx`의 `localFont({ variable })`가 정의처라 **정상 동작하는 코드**다. 그대로 짰으면 R16이 말하는 오탐사를 첫 검사부터 밟았다. 채택된 규칙은 **「자기참조 + 정의처 없음」**.

**기각 — `section-label.tsx`의 `display` 이관**

이 파일은 `text-xs font-semibold uppercase tracking-widest`, 즉 **라벨 레지스터**다. `display`(800 / **-0.03em**)와 `tracking-widest`(**+0.1em**)는 방향이 반대다. 이관 목록에 들어 있던 건 클래스를 안 보고 파일명만 본 자국이다.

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

> **범위 제약**: 플레이리스트/비유튜브 = 범위 외 → `videoId` nullable + 컴포넌트 폴백, 능동 차단 안 함.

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

---

## Phase P — 데모 배포 (2026-07-20)

> 원래 목표 "공유되는 클립 앱을 빠르게 띄운다" 실행. Vercel 기본 도메인(`*.vercel.app`)으로 배포 완료, 사용자 확인 = 정상 작동.

| 항목 | 결과 | 위치 |
|------|------|------|
| P-1 마이그레이션 베이스라인 | `migrate diff --from-empty --to-schema`로 `0_init` 생성(5테이블 + `isPublic`/`videoId` 인덱스) → `migrate resolve --applied`로 기존 Neon DB 베이스라인. Prisma 7에서 `--to-schema-datamodel` 폐기 | `prisma/migrations/0_init/migration.sql` |
| P-1 배포 연결 | `build` = `prisma migrate deploy && next build`. 동일 DB라 실배포도 no-op 통과 | `package.json` |
| P-2 환경변수 | `DATABASE_URL`·`BETTER_AUTH_SECRET`·`CRON_SECRET`·`BETTER_AUTH_URL`·`NEXT_PUBLIC_APP_URL` Vercel Production 등록 완료 | Vercel 대시보드 |
| P-3 정합 | `lang="en"` → `"ko"`(스크린리더 발음) | `app/layout.tsx` |
| 인증 URL 일원화 | 클라이언트 `baseURL` 제거 → 배포 도메인이 환경변수로만 결정. 커밋 `c16f87c` | `lib/authClient.ts` |

> **스모크 결과(2026-07-20)**: ✅ 익명 로그인 → 클립 저장 → 공개 토글 → `/clip/[id]` 비로그인 타 브라우저 열람 / ✅ `/explore` 목록 노출 + OG 카드(카카오톡·트위터) / ⏳ `/api/cron/cleanup` 401은 미검증 → `plan.md` 잔여. **(2026-08-03 해소** — fail-closed 가드 배포 후 프로덕션 무인증 호출이 401 반환 확인**)**
> **DB**: 프로덕션 = 개발용과 동일 Neon DB("일단"). 대가(개발 클립이 `/explore` 노출·개발 중 로그아웃이 데모 데이터 삭제·TTL cron이 개발 계정 청소)는 수용됨. 분리 시 `DATABASE_URL`만 교체하면 빈 DB에 `deploy`가 자동 적용.
> **회고(rules R6)**: 착수 전 `next build`로 재검증해 잔여 3건(`not-found.tsx`·`Video.createdAt`·`metadataBase`)이 이미 무효임을 확인하고 목록에서 삭제 — 문서 스냅샷을 그대로 작업 후보로 올리지 않음.

---

## 배포 검증 UX 결함 V-1·V-2 (2026-07-20)

> 배포 후 사용자 실사용에서 나온 두 건. 오류가 아니라 **체감 품질** 문제였고, 둘 다 로컬에선 안 드러나고 배포 환경(네트워크 왕복·실제 SNS 크롤러)에서만 보였다.

### V-1 공개 토글이 "안 눌리는" 것처럼 보임

**증상**: 스위치를 눌러도 즉시 반응이 없는데 실제로는 공개 처리됨.
**원인**: `checked={video.isPublic}`로 스위치가 서버 상태에 완전 종속인데 `onSuccess`에서야 `invalidateQueries` → 스위치가 움직이려면 **PATCH 왕복 + 목록 재조회 왕복**이 끝나야 함. 그 사이 pending·낙관적 갱신·성공 피드백이 전부 없었음.

| 항목 | 결과 | 위치 |
|------|------|------|
| 낙관적 갱신 | `onMutate`(cancelQueries → snapshot → `setQueryData`로 즉시 반영) / `onError`(스냅샷 롤백 + 기존 에러 토스트) / `onSettled`(invalidate) | `features/video/api/video.ts` |
| `/explore` 정합 | 무효화 범위를 `videoKeys.list()` → `videoKeys.all`로 확대 — 공개 여부가 바뀌면 공개 목록도 무효 | 〃 |

> **결정**: 낙관적 갱신으로 스위치가 즉시 움직이므로 잔여 항목이던 "공개 토글 성공 토스트"는 **중복 피드백** → 폐기.
> **미변경**: `useRemoveClip`도 같은 `/explore` 정합 갭이 있으나 이번 보고 범위 밖으로 두었음.

### V-2 SNS 공유 카드가 "기본 상태"라 이질적

**증상**: 썸네일은 나오지만 카드가 밋밋해 서비스 것처럼 안 보임.
**원인**: `/clip/[id]`가 `title`+`images`만 내보냄(`description`·`siteName`·`type`·`url` 없음, `twitter` 블록 없어 트위터가 소형 정사각 카드로 렌더). 루트에도 `openGraph` 없음. 썸네일은 `hqdefault` 480×360이라 16:9 영상이 4:3 레터박스.

| 항목 | 결과 | 위치 |
|------|------|------|
| 루트 기본값 | `metadataBase`(`NEXT_PUBLIC_APP_URL`) + title template `%s · Snipcut` + `openGraph`(type·siteName·locale·url·description) + `twitter.card` | `app/layout.tsx` |
| 클립 카드 | `description`(`유튜브 영상의 0:33 ~ 02:35 구간 클립`)·`url`·`type: "video.other"`·`alternates.canonical`·이미지 width/height/alt·`twitter: summary_large_image` | `app/clip/[id]/page.tsx` |
| 썸네일 해상도 | `ogThumbnail()` 신규 — `maxresdefault`(1280×720)를 HEAD로 확인해 쓰고, 없는 영상(404)은 `hqdefault`로 폴백. 크롤러를 붙잡지 않도록 `AbortSignal.timeout(2000)` | `lib/youtube.ts` |

> **함정(중요)**: Next는 하위 라우트가 `openGraph`를 정의하면 루트 것을 **병합하지 않고 통째로 대체**한다. 루트에만 `siteName`/`locale`을 두면 `/clip/[id]` 카드에서 사라진다 → 클립 페이지에 명시적으로 재선언. 실제 렌더 태그를 확인하고서야 발견.
> **`cache()` 미사용**: `ogThumbnail`을 React `cache()`로 감싸려다 되돌림 — `lib/youtube.ts`는 클라이언트 컴포넌트(`clipCard.tsx`)도 import하므로 서버 전용 API가 클라이언트 번들에 섞인다. `generateMetadata`에서 요청당 1회만 호출돼 불필요하기도 함.
> **검증**: `tsc --noEmit`·`eslint`·`vitest` 4/4·`next build`(12 라우트, 경고 0) 통과. `next start` 후 실제 렌더된 meta 태그를 `/clip/4`·`/`에서 확인 — og:title·description·url·site_name·locale·image(+width/height/alt)·type, twitter:card=summary_large_image 전부 출력.
> **잔여**: 루트 `og:image` 없음(1200×630 에셋 필요) · `convertIndicatorFormat` 자릿수 불일치(`0:33 ~ 02:35`) → `plan.md`.

---

## V-3 즉시 개선 — 뷰어 원본 링크 + 생성일 (2026-07-20)

> V-3("만들다 만 느낌") 중 **마이그레이션 없이 가능한 최소분**. 공유받은 사람이 원본으로 갈 경로가 아예 없던 문제를 먼저 해소. G(작성자)·좋아요는 결정 대기 → `plan.md`.

| 항목 | 결과 | 위치 |
|------|------|------|
| 원본 영상 링크 | `watchUrl()` 신규 — `watch?v=<id>&t=<startAt>s`로 **클립 시작 지점까지 딥링크**. 원본에서도 같은 구간부터 재생됨. `videoId` 없는 클립(범위 외 URL)은 저장된 `videoUrl` 폴백 | `lib/youtube.ts` |
| 생성일 표시 | `formatClipDate()` 신규. 메타 라인이 `구간 · 길이 · 생성일`로, `<time dateTime>` 시맨틱 마크업 | `features/video/utils/time.ts` |
| 뷰어 UI | 버튼 줄을 `flex-wrap` 그룹으로 바꿔 「링크 복사」(outline) + 「YouTube에서 원본 보기」(ghost, `ExternalLink`) 배치. `target="_blank"` + `rel="noopener noreferrer"` | `features/video/components/clipViewer.tsx` |

> **하이드레이션 함정**: 날짜 포맷터는 `Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", … })`로 **로케일·타임존을 고정**했다. 고정하지 않으면 UTC로 도는 Vercel 서버와 KST 브라우저가 서로 다른 날짜 문자열을 만들어 하이드레이션 불일치가 난다.
> **검증**: `tsc`·`eslint`·`vitest` 4/4·`next build`(경고 0) 통과. `next start`로 `/clip/4` 실측 — `href="…watch?v=LXb3EKWsInQ&t=33s"`(startAt=33 일치), `<time dateTime="2026-07-20T06:52:26.154Z">2026년 7월 20일</time>` 확인.
> **미적용**: `clipCard`(`/explore` 카드)에는 생성일·출처를 넣지 않았다 — 카드가 이미 썸네일 위 오버레이라 정보 추가 시 레이아웃 재설계가 필요, G 작업과 함께 다루는 게 맞음.

---

## API 성공 응답 봉투 통일 (2026-07-22)

> `plan.md` 선택 잔여였던 "성공 응답 형태 통일"(`{data}`/`{result}`/`{success:true}` 혼재) 착수. 에러 계약(`ApiError`)은 이미 통일(2026-07-06)이라 이번엔 **성공** 봉투만. 설계·리뷰는 대화로, 코딩은 모델. 커밋 `3b83c18`.

### 선택지 결정 — 판별 유니온 기각

axios·fetch 공용 자체봉투 `{ ok:true; data } | { ok:false; error }`를 검토했으나 기각. (1) React Query는 throw로 에러를 감지 → 유니온 반환은 `isError`를 무력화, (2) 에러를 body에 담으면 항상-200이 되어 axios 401 인터셉터·HTTP 시맨틱 상실, (3) better-auth catch-all은 실제 HTTP status라 이중 모델. **"스택의 결(throw + HTTP status)"을 따르는 게 최소 비용.**

| 항목 | 결과 | 위치 |
|------|------|------|
| 타입 | `ApiResponse<T> = { result: T; meta?: { nextCursor } }` — 페이로드=`result`, 페이지네이션=`meta`. 에러는 봉투 밖 | `lib/api.ts` |
| `GET /api/video` | `{ data }` → `{ result }` + 클라 리플(clipListFetcher 타입·`useVideoClipList` 언랩·낙관적 갱신 캐시 `old.data`→`old.result`) | `app/api/video/route.ts`, `features/video/api/video.ts` |
| `GET /api/video/public` | `{ result, nextCursor }` → `{ result, meta:{nextCursor} }` + fetcher·`getNextPageParam` | `app/api/video/public/route.ts`, `features/video/api/video.ts` |
| ack 정렬 | `DELETE /api/video/[id]`·`/api/auth/clean` `{success:true}` → `{result:true}`(body 미소비라 무리플) | 〃 |
| 예외 | `cron/cleanup`(내부 RPC `{deleted,cutoff}`)·better-auth catch-all은 규약 밖 | — |

> **검증**: `tsc --noEmit` exit 0. 겸사겸사 빌드 차단하던 빈 `app/api/user/route.ts` 제거(Next 라우트 검증기 "not a module"). 런타임 스모크(explore 무한스크롤 `meta.nextCursor`·대시보드 낙관적 갱신)는 브라우저 확인 잔여.

---

## Phase G — G-1b 닉네임 편집 + G-2 작성자 API (2026-07-22)

> Phase G(큐레이터 프로필 = 발견 통로)의 앞 두 조각. 계획·선결정은 `plan.md` Phase G, 기획 근거는 `product.md` Direction G.

| 항목 | 결과 | 위치 |
|------|------|------|
| G-1b 닉네임 편집 | `/settings` 닉네임 폼 — `updateUser({name})` + `useSession` refetch로 새로고침 없이 반영. 빈값·길이(2~20자) 검증, Enter 저장 | `app/settings/page.tsx`, `features/auth/components/nicknameForm.tsx` |
| GNB 진입 | 아바타 + 닉네임(미설정 시 "닉네임 설정") → `/settings` 링크 | `components/gnb.tsx`, `components/curatorAvatar.tsx` |
| 아바타 | 이니셜 원형(첫 글자 + `user.id` 해시 배경색). 결정론적·외부 의존 0 | `components/curatorAvatar.tsx` |
| G-2 작성자 API | `/api/video/public`·`clip/[id]` 조회에 `include:{user:{select:{id,name}}}` | `app/api/video/public/route.ts`, `app/clip/[id]/page.tsx` |
| 타입 분리 | 공개 전용 `PublicClip extends Video` + `ClipAuthor` 신설 → `Video`는 내 클립·토글용 유지 | `features/video/types/video.ts` |
| 도메인 분리 | 프로필 파이프라인 네이밍을 `user` → `curator`로 통일, `features/curator/` 신설 | 커밋 `2f1db3e` |

> **선행 검증(R6) 결과**: 익명 생성 시 `generateName` 미설정 → 모든 익명 유저가 `name = "Anonymous"` 리터럴 고정(`anonymous/index.mjs:46` `generateName?.() || "Anonymous"`). 기본 닉네임 자동생성(G-1a)이 별도 항목으로 남은 이유.
> **검증**: G-1b 브라우저 검증(저장 → 새로고침 없이 GNB 반영 → 토스트 → 재접속 영속), G-2는 실서버 `/api/video/public` 응답에 `user{id,name}` 확인.

---

## Phase G — G-3 도착지 프로필 (2026-07-24)

> `/curator/[id]`를 "통로의 도착지"로 세운 단계. 커밋 `447bec7`(서버 전환·메타데이터)·`2e3f644`(bio 데이터 계층).

### 서버 컴포넌트 전환 — 세 요구가 한 덩어리였던 이유

클립 수·`notFound`·OG 메타데이터는 따로 못 고친다. 페이지가 `"use client"`인 한 ① 클라이언트 `notFound()`는 초기 HTTP 응답이 200이라 크롤러에겐 404가 아니고 ② `generateMetadata`는 서버 컴포넌트가 전제이며 ③ `clips?.length`는 무한쿼리의 **로드된 페이지 합계**(첫 20개)라 카운트가 될 수 없다. → 서버 페이지에서 조회·판정하고 클라이언트 자식엔 결과만 넘기는 구조로 함께 전환.

| 항목 | 결과 | 위치 |
|------|------|------|
| 조회 | `client.user.findUnique` + `_count:{video:{where:{isPublic:true}}}`, `cache()`로 페이지·`generateMetadata` 간 1회 dedup | `app/curator/[id]/page.tsx` |
| 404 | **유저 행이 없을 때만** `notFound()` | 〃 |
| 메타데이터 | `title`=닉네임, `description`=`공개 클립 N개`, `openGraph type:"profile"`+`siteName`·`locale` 재기입, **0클립이면 `robots:{index:false}`** | 〃 |
| 뷰 | 헤더(아바타·`h1` 닉네임·bio 조건부·클립 수) + 0클립 빈 상태 + `ol`/`ClipCard` 목록 | `features/curator/components/curatorProfile.tsx` |
| 목록 | `/api/video/public`에 `userId` 필터 확장 → `usePublicClipList(userId?)` | `app/api/video/public/route.ts`, `features/video/api/video.ts` |
| bio DB | `User.description String?` + 마이그레이션 `add_user_description`(Phase G 첫 마이그레이션) + `additionalFields.description` | `prisma/schema.prisma`, `lib/auth.ts` |

### 404 기준 개정 — "공개 클립 0이면 404"를 폐기한 이유 (2026-07-24)

- **깜빡임**: 클립을 전부 비공개/삭제하면 URL이 죽고 다시 공개하면 부활. 공유된 작성자 링크·북마크의 생사가 콘텐츠 개수에 매달린다.
- **실익 없음**: 작성자 링크는 공개 클립 표면(G-4 카드·뷰어)에만 붙으므로 링크를 타고 온 프로필은 항상 클립 ≥1이고, cuid는 추측·열거 불가라 0-클립 프로필엔 도달 경로 자체가 없다.
- **durable 경계는 TTL이 이미 정해뒀다**: `cleanup`이 공개 클립 없는 30일 비활성 익명 유저의 **행 자체를 삭제**([route.ts:21-27](app/api/cron/cleanup/route.ts#L21-L27)) → "프로필 영구 존재"는 애초에 불가능하고 **정리된 뒤의 404**가 자연스러운 의미가 된다. TTL 조건은 건드리지 않는다(풀면 익명 행이 무한 적재).
- 결론: 빈 프로필의 색인 방지는 404가 아니라 **`noindex`**로.

> **회귀 1건(R7)**: `description`을 select에 넣자 프로필이 전부 "불러오기 실패" — nullable 컬럼은 값이 없으면 `null`인데 DTO zod가 `.optional()`(undefined만 허용)이었다. `.nullish()`로 수정. 규칙 `rules.md` R7.
> **잔재(2026-07-27 발견)**: 서버 전환으로 `GET /api/curator/[id]`·`useCuratorProfile`·`curatorKeys`가 호출자 0이 됨 + 프로필 목록에 「더보기」 미노출 → `plan.md` Phase G 「G-3 잔재」로 이관. 규칙 `rules.md` R8.
> **처분 완료(2026-07-31)**: 위 데이터 경로 4개 삭제 ↓ 「G-3 잔재 — 데이터 경로 처분」. 「더보기」는 2026-08-03 완료.

---

## G-3 잔재 — 죽은 데이터 경로 처분 (2026-07-31)

G-3 서버 전환이 **HTTP 경계 자체를 없앴는데** 그 경계에 붙어 있던 사슬(라우트 → axios → zod 파싱 → RQ 캐시)이 사흘간 남아 있었다. R8이 예고한 청구서를 별도 작업으로 치른 것.

### 삭제 내역

| 대상 | 처분 | 근거 |
|------|------|------|
| `app/api/curator/[id]/route.ts` | 전체 삭제 | 유일한 HTTP 소비자가 `curatorProfileFetcher`인데 그것도 함께 죽음 |
| `features/curator/api/curator.ts` | 전체 삭제 | `useCuratorProfile` — 임포트하는 파일 0 |
| `features/curator/api/curator.keys.ts` | 전체 삭제 | `curatorKeys` — 소비자가 위 파일뿐 |
| `features/curator/types/curator.ts` | **부분** — zod 스키마·`parseCuratorProfile`·`import z` 제거, `CuratorProfile` 인터페이스 존치 | 런타임 파싱 경로는 죽었으나 **타입 계약은 살아 있다**(`curatorProfile.tsx` prop) |

### 왜 "호출자 0"이 아니라 "경계 소멸"로 판단했나

zod 스키마는 *HTTP 경계에서 `unknown`을 검증*하려고 있었다. 서버 컴포넌트가 Prisma를 직접 부르면서 넘어오는 값에 이미 타입이 붙었고, **검증할 경계가 사라졌다.** 반면 컴포넌트 경계는 그대로라 타입만 남았다. 그래서 파일 단위가 아니라 심볼 단위로 갈렸다.

**남겨두는 쪽이 더 위험했다**: 서버 페이지는 `_count`(공개 클립 수)를 DB에서 세어 오는데 지운 API의 select엔 `_count`가 없었다. 같은 "프로필 데이터"의 형태가 둘로 갈린 상태였고, 다음 소비자가 훅 쪽을 집으면 클립 수 없는 반쪽을 받아 **G-3이 풀었던 문제를 처음부터 다시 밟는다**. YAGNI 정리가 아니라 오답 재발 방지.

### 검증

`pnpm lint` 0 · `pnpm build` 통과(`/api/curator/[id]`가 라우트 목록에서 사라지고 `/curator/[id]`는 유지) · `pnpm test` 10/10.

> `/api/curator/[id]`는 배포된 공개 URL이라 삭제 후 404가 된다. 문서화해 공개한 API가 아니고 우리 클라 전용이라 외부 소비자는 없다.

### 프로필 목록 「더보기」 + 상태 화면 정합 (2026-08-03)

헤더는 서버 `_count`로 **정확한 클립 수**를 보여주는데 목록은 무한쿼리 첫 페이지(20개)에서 멈춰 있었다 — 클립 21개 이상인 큐레이터에서 둘이 어긋난다.

| 항목 | 내용 |
|------|------|
| 더보기 | `fetchNextPage`·`hasNextPage`·`isFetchingNextPage` 노출 + 버튼(`/explore` 패턴 이식) |
| **error 분기 신설** | 없어서 쿼리 실패 시 `clips`가 `undefined` → `clips?.map`이 조용히 아무것도 안 그림. **헤더엔 "클립 수 5", 목록은 텅 빈** 상태가 났다 |
| 빈/에러 화면 | 생 `<div>` → `EmptyState`(아이콘·설명). 에러 문구는 `/explore`와 **동일하게** 통일 — 같은 실패에 두 화면이 다른 말을 하면 다른 상황으로 읽힌다 |
| 빈 상태 차이 | `/explore`는 「클립 만들기」 action이 있으나 프로필은 **남의 페이지**라 방문자에게 생성을 권할 맥락이 없어 action 없음 |
| 색상 | `text-gray-300` → `text-muted-foreground`. G-4의 `text-white`와 같은 종류 — 앱 기본이 라이트 테마라 거의 안 보였다 |
| `retry: false` | `usePublicClipList`에 추가. 실패 시 즉시 에러 화면 + 새로고침으로 복구(별도 「다시 시도」 버튼은 과함) |

분기 순서는 `clipCount === 0` → `isLoading` → `error` → 목록. `clipCount`는 서버가 준 정확한 값이라 쿼리를 기다릴 이유가 없어 맨 앞에 둔다.

> **검증 기법**: 클립 21개를 만드는 대신 `/api/video/public`의 `PAGE_SIZE`를 임시로 `1`로 내려 커서 페이지네이션 경로를 그대로 태웠다(확인 후 20 복구). 판정 기준은 "끝까지 눌렀을 때 버튼이 사라지고 목록 수 == 헤더 수".

---

## 🏁 Phase G 종료 (2026-08-03)

**범위**: 작성자를 "표시"가 아니라 **탭 가능한 발견 통로**로 심는다 — 공유 표면에 정체성 → `/curator/[id]` 도착지 → 큐레이터의 다른 클립.

체크리스트 전항(G-1a·G-1b·G-2·G-3·G-4·G-5) + G-3 잔재 2건 완료. 세부는 위 각 섹션.

### 선결정 아카이브 (locked 2026-07-21~28) — 후속 작업의 전제

- **프로필 노출** = 유저 행이 있으면 자동(플래그 없음 → 마이그레이션 0)
- **도착지** = `/curator/[id]`, 라우트 키 = better-auth `user.id`. **404는 유저 행이 없을 때만**(2026-07-24 개정) — 공개 클립 0은 빈 상태 + `noindex`
- **닉네임 설정** = `/settings`(`updateUser`). GNB엔 진입 링크만
- **아바타** = 이니셜 원형(닉네임 첫 글자 + `user.id` 해시 hue). 외부 의존·저장소 0
- **공개-프로필 필드 위치** = 별도 `Profile` 테이블 없이 better-auth `User`에 직접(A안). **다른 관심사 필드가 오면 그때 분리**(B 전환선).
- **닉네임 정체성** = 생성 시 `Anonymous {4자리}` 자동생성, **표시-시점 폴백 없음**
- ⛔ **제외** = 팔로우·알림·좋아요(YAGNI + 익명 제약)
- `userId`가 URL에 노출되나 익명 cuid(비-PII) → 수용
- TTL cron은 공개 클립 보유자를 제외하므로 owner 보존에 추가 작업 없음

> **다음**: M·N·I·H·F·C 재평가. M(집계)·N(시맨틱)은 G가 토대이나 **기본 탐색**(정렬·검색·필터)이 먼저다 — `plan.md` 📦 보류 참조.

---

## Phase G — G-1a 익명 기본 닉네임 자동생성 (2026-07-28)

### 문제 — 폴백을 늘릴 것인가, 상태를 없앨 것인가

익명 `name`이 `anonymous()` 무옵션이라 **전부 `"Anonymous"` 리터럴 하나**였다. G-4는 작성자를 ClipCard·ClipViewer·OG에 심는 작업인데, 그대로 붙이면 `/explore`가 죄다 같은 이름으로 깔린다.

코드는 이 리터럴을 **"미설정" 센티널**로 쓰고 있었다 — `DEFAULT_ANON_NAME`과 비교해 GNB는 "닉네임 미설정", 편집 폼은 빈칸 시작. 반면 `/curator/[id]` `h1`은 폴백 없이 그대로 출력 — **표시 규칙이 이미 갈려 있었고**, G-4가 분기를 3곳 더 늘릴 참이었다.

선택지는 ⓐ 생성 시 이름 구별 ⓑ 카드에도 폴백 문구 ⓒ 기본 이름이면 작성자 줄 숨김이었다. ⓑ는 분기를 5곳으로 늘리고, ⓒ는 카드 대부분에서 작성자 줄이 사라져 **G-4의 목적(발견 통로) 자체를 무력화**한다. → **ⓐ 채택: 표시-시점에 가리는 대신 생성 시점에 구별시켜 "미설정" 상태 자체를 제거.**

### 변경

| 항목 | 내용 | 파일 |
|------|------|------|
| 생성기 | `anonymous({ generateName })` → `Anonymous {1000~9999}` | `lib/auth.ts` |
| 폴백 제거 | `hasNickname`·"닉네임 미설정" 삭제 → 이름 그대로 표시 | `components/gnb.tsx` |
| 상수 소멸 | `DEFAULT_ANON_NAME` 삭제, 폼은 현재 이름 prefill | `features/auth/components/nicknameForm.tsx` |
| 기존 데이터 | `name = 'Anonymous'` 행을 사용자가 DB에서 직접 삭제(마이그레이션·백필 없음) | — |

### 부수 효과 — R9가 예고한 크로스임포트 제약이 함께 소멸

G-4 착수 전 대조에서 「`DEFAULT_ANON_NAME`을 `features/video`가 못 가져다 쓴다(eslint `no-restricted-imports`)」가 **선행 처리 대상**으로 잡혀 있었고, 해법은 "상수를 `lib/`로 이전"이었다. 그런데 ⓐ를 택하자 **상수 자체가 사라져** 이전 커밋이 불필요해졌다. → `rules.md` R9 보강.

### 검증

- `pnpm lint` 0 problems · `pnpm build` 통과(타입 포함)
- `grep DEFAULT_ANON_NAME|hasNickname` → 0건 (상수 완전 제거 확인)
- 브라우저 검증(사용자, 2026-07-28): 재로그인 시 GNB에 `Anonymous NNNN` 표시, 정상 작동 확인

> **감수**: 이름이 전부 `Anonymous`로 시작해 `CuratorAvatar` 이니셜이 전원 `A`. 배경색이 `user.id` 해시라 구별은 유지되므로 수용 — 부족하면 `generateName` 포맷 1줄 교체.
> **미검증**: 4자리라 유저가 늘면 동명이인이 난다. `name`에 unique 제약이 없고 라우트 키가 `user.id`라 기능 영향은 없다.

---

## Phase G — G-4 통로 연결 (2026-07-28)

작성자를 "표시"가 아니라 **탭 가능한 발견 통로**로 심는 Phase G의 본체. 공유 표면(카드·뷰어·OG)에 정체성을 붙여 `/curator/[id]` 도착지로 잇는다.

### 변경

| 항목 | 내용 | 파일 |
|------|------|------|
| prop 타입 상향 | `Video` → `PublicClip`(작성자 동봉). 호출자 2곳이 모두 `usePublicClipList`(`PublicClip[]`)를 쓰고 있어 깨지는 소비자 없음 | `clipCard.tsx`·`clipViewer.tsx` |
| 작성자 링크 | `CuratorAvatar` + 이름 → `/curator/[id]` | 위 2개 |
| 중복 억제 | `showAuthor?: boolean`(기본 `true`) — 프로필에선 같은 이름이 20번 반복되므로 off | `curatorProfile.tsx` |
| OG description | `{작성자}님이 자른 {range} 구간 클립` — 공유 카드가 설명을 **뒤에서 자르므로** 작성자명을 선두에 | `app/clip/[id]/page.tsx` |

### 착수 전 제약 3건 중 2건이 미리 소멸해 있었다

2026-07-27 코드 대조에서 3건이 걸려 있었으나, 실제 착수 시점엔 prop 타입 1건만 남았다 — ⛔ 크로스임포트와 ❓ "Anonymous" 표시 결정은 **G-1a가 함께 해소**했다. 선행 순서를 바꾼 판단이 회수된 셈(R1 — 당시 R2. 2026-08-31에 R1로 흡수됐다).

### 레이아웃 함정 3개 (페어 작업 중 발견)

- **중첩 앵커**: 카드 썸네일이 이미 `<Link>`라 작성자 링크를 그 안에 넣으면 `<a>` 안의 `<a>`가 된다 → `<li>` 직속 형제로 배치
- **`w-fit`이 카드에만 필요**: 카드의 `<li>`가 `flex flex-col`이라 자식이 `stretch`로 늘어나 이름 옆 빈 공간까지 클릭 영역이 된다. 뷰어는 부모가 평범한 `<div>`라 `inline-flex`로 충분 — **같은 마크업인데 부모에 따라 처방이 다르다**
- **`text-white` 금지**: 앱은 기본 라이트(`layout.tsx`에 `dark` 클래스 없음)라 페이지 배경 위 흰 글씨는 사라진다. 썸네일 오버레이 안의 `text-white`는 검은 그라디언트 위라 유효 — 같은 파일 안에서도 배경이 다르면 판단이 갈린다
- `CuratorAvatar`는 크기 오버라이드 시 `size-*`와 `text-*`를 **같이** 넘겨야 한다(기본 `size-6 text-xs`라 원만 커지고 글자가 작게 남는다)

### 검증

- `pnpm lint` 0 problems · `pnpm build` 통과(타입 포함)
- 브라우저 육안 확인(사용자, 2026-07-28) — 카드 작성자 → 프로필 도착, 썸네일은 여전히 클립으로, 프로필 카드엔 작성자 미노출

> **발견해 등록한 별건 2개**(`plan.md` 🐛): 플레이리스트 URL의 `videoId` null → 썸네일만 플레이스홀더인데 **영상은 재생되는 불일치** · 그 폴백 SVG가 오류 화면처럼 읽힘(문구가 사실과 다르고 `fullback` 오타 노출).

---

## Phase G — G-5 bio 편집 경로 (2026-07-31)

`User.description` 컬럼과 서버 `additionalFields`는 G-3에서 이미 있었으나 **편집 경로가 없어 값이 항상 `null`** 이었다. 프로필의 bio 자리가 영원히 비는 상태를 푼다.

### 변경

| 항목 | 내용 | 파일 |
|------|------|------|
| `required` 보정 | `additionalFields.description`에 `required: false`. 소스 확인 결과 **기본값이 `true`**(`@better-auth/core` `DBFieldAttributeConfig`)라 Prisma `String?`와 어긋나 있었다 | `lib/auth.ts` |
| 클라 타입 추론 | `inferAdditionalFields<typeof auth>()` 플러그인 추가 — 이게 있어야 `description`이 클라 세션·`updateUser` 타입에 뜬다 | `lib/authClient.ts` |
| 세션 노출 | `CompatSession`에 `description: string`(비옵셔널 — 항상 `?? ""`로 채워지므로) | `hooks/useSession.ts` |
| 폼 통합 | `nicknameForm` → `profileForm`. 닉네임+소개를 **한 번의 `updateUser`로 저장**(버튼 1개). 소개는 160자 상한, 하한 없음 | `features/auth/components/profileForm.tsx` |

### 폼을 합친 이유

별도 `bioForm`을 두면 저장 버튼이 2개가 되는데, `/settings`는 "프로필 정보를 관리하세요"라는 단일 화면이고 `updateUser`가 두 필드를 한 번에 받는다. 분리하면 중복 코드 + 사용자에게 저장 두 번을 요구한다.

검증 규칙은 필드마다 갈린다 — **닉네임은 2~20자 필수, 소개는 비워도 되고 160자 상한만.** 비운 경우 `""`를 그대로 보낸다(`null` 강제 변환 없음): 표시 측이 `{curator.description && ...}`로 falsy를 거르므로 결과가 같고, `type: "string"` 필드에 `null`을 보내는 위험을 피한다.

### 검증

- `pnpm lint` 0 problems · `pnpm build` 통과
- 브라우저 왕복 검증(사용자, 2026-07-31): 저장 → **새로고침 후 유지** → `/curator/[id]` 표시 → 비우고 저장 시 사라짐 → 닉네임만 바꿔도 소개 유지. 새로고침 유지가 핵심 관문이었다 — `required:false`와 `inferAdditionalFields` 중 하나만 어긋나도 저장은 성공처럼 보이고 값이 안 남는다

> **폼 라이브러리 판단(2026-07-31)**: TanStack Form 도입을 검토했으나 **보류**. 호환성 문제는 없으나(React 19.2.7·Next 16.2.9 지원, 공개 API가 `use` 접두사를 지켜 R3 위험 없음) 코드베이스 전체에 `<form>`이 이 하나뿐이고 필드 2개·검증 두 줄이라 YAGNI. 도입 신호: 폼 3개 이상 / 필드별 비동기 검증(닉네임 중복 등) / 멀티스텝 폼 상태.

---

## `convertIndicatorFormat` 자릿수 통일 (2026-08-03)

같은 화면에 `0:33`과 `02:35`가 섞여 나왔다. 1시간 미만 분기만 분을 zero-pad하고 있었기 때문(`time >= 60` 분기의 `zeroFormatter(minute)`).

**규칙 확정**: 미디어 플레이어 관례대로 **맨 앞 단위만 채우지 않는다** — 1시간 미만은 `M:SS`, 1시간 이상은 `H:MM:SS`. 그래서 `1:05:03`(시가 안 채워짐)은 원래 맞았고, `02:35`만 틀렸다.

가운데 분기의 패딩을 빼자 마지막 분기(`time < 60`)와 **완전히 같아져** 3분기가 2분기로 줄었다 — `time < 60`이면 `minute`이 0이라 `${minute}:${pad(second)}`가 그대로 `0:33`을 만든다.

**영향**: 표시 6곳(OG description·클립 길이 배지·내 클립 목록·뷰어 range/length·편집 리드아웃). **저장·파싱 경로 없음** — 전부 화면 출력이라 데이터 영향 0.

**회귀 고정**: `test/time.test.ts` 신설(4 describe / 경계 60초·3600초 포함, `currentTime`이 실수로 들어오는 케이스도). 이 함수는 "분을 채우는 게 자연스러워 보이는" 착시가 있어 다시 건드릴 여지가 컸다.

검증: `pnpm test` 14/14 · lint 0 · build 통과.

---

## 플레이리스트 페이지 URL 거부 (2026-08-03)

「썸네일이 플레이스홀더로 뜬다」로 등록됐던 항목인데, **문제는 썸네일이 아니라 저장이었다.**

### 무엇이 깨져 있었나

`youtube.com/playlist?list=PL...`은 경로가 `/playlist`고 `v`가 없어 `extractVideoId`가 `null`을 반환한다. 그런데 저장은 통과했고(2026-06-24 「능동 차단 안 함」 결정), `videoId: null`인 행이 만들어졌다.

**소스 확인** — `youtube-video-element@1.9.0`은 영상 ID를 못 찾으면 `PLAYLIST_MATCH_SRC`로 `list`를 뽑아 `listType:"playlist"`로 **목록 전체를 임베드**한다. 그래서 재생은 된다. 하지만 `currentTime`은 "지금 틀고 있는 영상" 기준이라, 저장한 `startAt~endAt`이 **어느 영상에든 붙는다.** 소유자가 순서를 바꾸면 다른 장면이 나온다 → **재현 불가능한 클립**.

저장 직후엔 정상으로 보이고(플레이리스트가 1번부터 시작하니까) 나중에 조용히 어긋나는 종류였다. 썸네일 깨짐이 그나마 유일한 시각적 단서였다 — 그래서 `list`로 썸네일을 채우는 안(ⓑ)은 **그 단서마저 지우므로 가장 나빴다.**

### 결정: 거부 (ⓐ)

**범위는 생각보다 좁다.** URL이 두 종류인데 하나는 이미 정상이었다:

| URL | 상태 |
|---|---|
| `watch?v=X&list=Y` (목록 안에서 영상 보다 복사) | ✅ 원래 정상 — `v`를 뽑고 `list`는 무시 |
| `playlist?list=Y` (목록 페이지 복사) | ❌ 거부 대상 |

②에서 개별 영상을 뽑는 건 **파싱으로 불가능**하다 — URL에 영상 정보가 없다. YouTube Data API로 조회해도 "몇 번째를 고를 것인가"는 우리가 찍는 것이다. 즉 *못 다루는 형식*이 아니라 **사용자가 영상을 지정하지 않은 입력**이라, 거부하고 안내하는 게 정직하다.

정식 지원도 결국 개별 영상 ID로 환원된다(`list`+인덱스는 순서가 바뀌면 깨짐) — 그건 ①이 이미 하는 일이다. "여러 영상에 걸친 클립"은 별도 디렉션`done.md` 「플레이리스트 페이지 URL 거부」.

### 구현

`videoRequestSchema.videoUrl`에 `extractVideoId(url) !== null` refine **한 곳**. 서버 `POST /api/video`와 클라 `saveClip`이 같은 스키마를 `safeParse`하므로 양쪽이 함께 막힌다(파일 주석의 "단일 소스" 의도 그대로).

- `z.url()`과 refine의 메시지를 **갈라** 빈 주소("영상을 먼저 불러와 주세요")와 영상 미지정("영상 하나를 지정하는 유튜브 주소를 넣어주세요")을 구분
- `useVideoControl`의 메시지 맵에서 `videoUrl` 항목 **삭제** — 맵이 먼저 잡혀 zod 메시지를 가리고 있었다. 이제 맵 우선·zod 폴백으로 필드별 문구가 자연스럽게 흐른다
- zod 4에서 `message:`는 **deprecated**(`api.d.cts` `@deprecated ... Use 'error' instead`) → 파일 내 기존 refine까지 `error:`로 통일

### 부수 발견 — vitest에 `@/` alias가 없었다

새 테스트가 `Cannot find package '@/lib/youtube'`로 실패. `vitest.config.ts`가 아예 없어 **`@/`를 임포트하는 모듈은 테스트에서 불러올 수조차 없는** 상태였다. 기존 테스트(youtube·cron-help)가 통과한 건 그 대상들이 앱 내부 모듈을 임포트하지 않아 우연히 안 걸린 것.

`vitest.config.ts` 신설로 tsconfig `paths`와 정렬 → 앞으로 앱 모듈 대부분이 테스트 가능해졌다.

### 검증

`test/video-schema.test.ts` 신설(통과/거부/메시지 분기) + `youtube.test.ts`에 플레이리스트 케이스 추가 — 기존 테스트에 **정작 `/playlist?list=`가 빠져 있었다.**
`pnpm test` 21/21 · lint 0 · build 통과.

> **남은 영향**: 신규 클립은 `videoId`가 항상 채워지므로 폴백 썸네일은 기존 `videoId=null` 행에서만 뜬다.

---

## 폴백 썸네일 — SVG 에셋 → 컴포넌트 (2026-08-03)

바로 위 항목의 남은 짝. 「재생할 영상이 없습니다」라는 **틀린 문구**와 `fullback` 오타가 30px로 화면에 노출되고 있었다(`public/fullback_video_thumbnail_placeholder.svg`).

### 왜 문구가 틀렸나

없는 건 **썸네일뿐**이고 영상은 실제로 재생된다. 오류 화면처럼 읽히는데 사실은 오류가 아니었다. `fullback`은 브랜드명도 아니다 — 브랜드는 `Snipcut`([layout.tsx:27](app/layout.tsx#L27)) — 그냥 `fallback` 오타이자 내부 용어라 사용자에게 보일 이유가 없었다.

**추가로**: viewBox가 `710×450`(1.58:1)인데 배경 `rect`는 `680×383`이라 우·하단에 빈 여백이 있었고, 카드는 `aspect-video`(1.78:1) + `object-cover`라 **위아래가 잘렸다.** 즉 잘 읽히지도 않는 자리에서 틀린 내용만 차지하고 있었다.

### 결정: 설명 문구를 없애고 브랜드 마크만

「썸네일을 불러올 수 없어요」류로 **약하게 고쳐 쓰는 안은 기각**했다. 카드 크기에서 어차피 읽히지 않으면서 "무언가 실패했다"는 인상만 남긴다. 대신 `BrandMark` + `Snipcut` 워드마크만 두어 빈 칸이 **의도된 상태**로 읽히게 했다.

### 구현: 정적 에셋 → React 컴포넌트

SVG 파일이라 테마 토큰을 못 받아 하드코딩 hex(`#1e293b`·`#0f172a`·`#94a3b8`)로 **항상 어두운 카드**였다 — 라이트 전용 테마에서 홀로 튀는데다 불변 제약 「하드코딩 hex 금지」의 예외 지점이었다.

`features/video/components/clipThumbnailFallback.tsx` 신설로 `bg-muted`·`text-muted-foreground`를 그대로 받게 하니 **예외 자체가 소멸**했다. `clipCard`는 `thumbnailUrl() ?? "/fullback_...svg"` 폴백을 삼항 분기로 바꿔 `<Image>`와 컴포넌트를 가른다. 폴백은 순수 장식이므로 `aria-hidden`(클립 제목은 이미 카드 오버레이에 있다).

에디터 export 산물이라 모든 노드에 붙어 있던 중복 인라인 `style`, 오타 파일명(`fullback_...`) 모두 파일 삭제로 함께 정리됐다.

### 검증

`tsc --noEmit` 0 · eslint 0. 참조는 `clipCard.tsx` 한 곳뿐이라 삭제 후 잔여 참조 없음.

---

## 브랜드 락업 + 루트 og:image (2026-08-03)

### 경위 — 이름을 바꾸려다 안 바꿨다

`Snipcut`이 선점된 이름이라는 제보로 시작했으나, 확인 결과 **미용실**과 **MS Store 스크린샷 도구**였다. 둘 다 동종 SaaS가 아니고 비상업 포트폴리오라 분쟁 소지도 SEO 경쟁도 약하다 → **개명 기각**(Looplet·Curio 등 후보군 폐기).

**대신 그 스크린샷 도구가 진짜 문제를 알려줬다.** 소프트웨어 맥락에서 `snip`은 Windows Snipping Tool 때문에 **화면 캡처**로 먼저 읽힌다. 같은 이름의 스크린샷 도구가 실제로 존재한다는 게 그 증거다. 이름을 버릴 이유는 아니고, **혼자 두지 말라**는 신호다.

### 결정: 카테고리 디스크립터를 워드마크에 고정

시적인 태그라인이 아니라 카테고리를 못박는 짧은 말이 필요했다 — 기존 카피(meta description·히어로 문장)는 길어서 썸네일 크기에서 그 역할을 못 한다.

**`유튜브에서 좋아하는 구간만`** 확정. 「유튜브」가 들어갈 것을 제약으로 뒀다(오독 차단이 목적이므로).

`lib/brand.ts`에 `BRAND_NAME`·`BRAND_DESCRIPTOR`·`BRAND_DESCRIPTION` 단일 소스 신설. 코드 곳곳에 흩어져 있던 `"Snipcut"` 리터럴 7곳을 흡수했다.

`components/wordmark.tsx`(마크+이름, `sm`/`md`/`lg`) 신설 → GNB·홈 히어로·폴백 썸네일이 같은 비율을 공유한다. 색은 상속(`BrandMark`가 `stroke-current`)이라 폴백에선 `text-muted-foreground` 하나로 전체가 죽는다.

### og:image — 정적 에셋이 아니라 `ImageResponse`

「1200×630 이미지 제작 선행이라 코딩 작업이 아님」으로 미뤄뒀던 항목인데, `next/og`의 `ImageResponse`를 쓰면 **코드로 끝난다**. `app/opengraph-image.tsx` 하나로 홈·`/explore`·`/privacy`·`/settings` 전부 커버(런타임 확인).

디자인은 앱의 작업 패널과 같은 카드 형태 — 공유 카드에서도 같은 제품으로 읽히게.

### 걸린 것 ① — Satori는 `woff2`를 못 읽는다

저장소 본문 폰트는 `PretendardVariable.woff2` 하나뿐이라 그대로 두면 **한글이 두부(□)로 나온다.** 정적 TTF 원본은 2.6MB씩이라 그대로 커밋할 수도 없었다.

→ **서브셋**. 이 이미지에 실제로 그려지는 글자 + ASCII만 남겨 **2.6MB → 46KB/48KB**.

재생성 절차(문구를 바꾸면 다시 떠야 한다):

```
# Pretendard v1.3.9 릴리스 zip에서 public/static/alternative/*.ttf 추출
npm i subset-font   # 임시 작업 디렉터리에서
# subsetFont(buf, ASCII + 그릴 문자열, { targetFormat: "truetype" })
#   Bold   → app/fonts/Pretendard-og-Bold.ttf     (워드마크 "Snipcut")
#   Medium → app/fonts/Pretendard-og-Medium.ttf   (디스크립터)
```

### 걸린 것 ② — Satori는 CSS 변수도 Tailwind도 모른다

인라인 스타일에 실제 색을 넣어야 해서 `globals.css :root`의 oklch를 sRGB로 환산해 수동 동기화했다(`--primary` `oklch(0.577 0.241 26)` → `#e6001b`). 불변 제약 「하드코딩 hex 금지」가 닿지 않는 **렌더러 밖** 영역이라 파일 상단에 명시.

### 부수 수정 2건

- **`/privacy` 제목이 두 번 붙고 있었다** — `title: "개인정보처리방침 — Snipcut"`인데 루트 template이 `%s · Snipcut`이라 실제 렌더는 `개인정보처리방침 — Snipcut · Snipcut`. 서비스명을 빼서 `개인정보처리방침 · Snipcut`으로 교정
- **`videoId=null` 클립의 공유 카드에 이미지가 아예 없었다** — `images: []`(빈 배열)은 "이미지 없음"으로 확정돼 루트 `opengraph-image`까지 덮는다. `undefined`로 바꿔 폴백되게 함. *DB가 비어 있어 런타임 확인은 못 함 — 형제 라우트 상속만 확인.*

### 검증

`tsc --noEmit` 0 · eslint 0 · build 통과 · `pnpm test` 21/21.
`next start`로 실제 PNG를 받아 **육안 확인**(한글 정상, 두부 없음) + `/privacy`·`/explore`·`/settings` og:image 상속 확인.

---

## 저장소·도메인 이전 + 앱 주소 단일화 (2026-08-03)

브랜딩을 코드에 넣고 나니 저장소 이름(`youtube-cutter-renew`)과 배포 도메인이 브랜드와 어긋나 있었다. **공유된 클립 링크가 0개인 지금이 마지막으로 공짜인 순간**이라 판단해 이전.

### 결과

| | 이전 | 이후 |
|---|---|---|
| GitHub | `kth9192/youtube-cutter-renew` | **`kth9192/snipcut`** |
| Vercel 도메인 | `youtube-cutter-renew.vercel.app` | **`snipcut-app.vercel.app`** |
| 배포 환경변수 | 5개 | **3개**(`DATABASE_URL`·`BETTER_AUTH_SECRET`·`CRON_SECRET`) |

### 알아낸 Vercel 동작 (추측이 여러 번 빗나간 구간)

- **GitHub 저장소 이름 변경은 무해하다.** 옛 URL이 자동 리다이렉트되고 Vercel 연결도 안 끊긴다(repo **ID**로 붙어 있음). 옛 remote로 push해도 새 위치로 안내하며 통과했다.
- **저장소 이름을 바꿔도 Vercel 도메인은 안 바뀐다.** `.vercel.app`은 **Vercel 프로젝트 이름**에서 파생되지, 저장소 이름과 무관하다.
- **Vercel 프로젝트 이름을 바꿔도 도메인이 안 바뀔 수 있다** — 원하는 서브도메인이 **이미 점유돼 있으면** 조용히 기존 도메인을 유지한다. `snipcut.vercel.app`이 제3자 것이라 그랬다.
- **Domains 탭은 "내가 산 도메인을 붙이는" 곳**이지 `.vercel.app` 서브도메인을 고르는 곳이 아니다. 서브도메인을 바꾸려면 **프로젝트 이름을 바꾼다**(`snipcut-app`으로 확인됨).

> ⚠️ **`*.vercel.app`의 404는 "비어 있음"을 뜻하지 않는다.** 점유됐지만 서빙 안 하는 도메인도 404다. 이 판독으로 두 번 틀렸다(`snipcut.vercel.app`을 비었다고 판단 → 실제로는 제3자 점유). 가용 여부의 유일한 권위자는 **Vercel이 이름을 할당해 줄 때**다 — 새 프로젝트가 `snipcut-two`를 받은 것이 그 답이었다.

### 앱 주소 단일화 — `lib/appUrl.ts`

이전 중에 **배포 빌드가 깨졌다**: `BETTER_AUTH_URL`에 스킴 없는 호스트(`snipcut-two.vercel.app`)가 들어가 `/_not-found` 프리렌더에서 `Invalid base URL`.

원인은 값 두 개를 따로 관리한 것. `metadataBase`와 better-auth `baseURL`은 **auth 서버가 같은 앱 안에 있어 항상 같은 값**인데 `NEXT_PUBLIC_APP_URL`·`BETTER_AUTH_URL` 두 이름으로 갈려 있었고, 도메인이 바뀌자 한쪽만 갱신됐다.

→ `lib/appUrl.ts` 단일 소스. `NEXT_PUBLIC_APP_URL` → `VERCEL_PROJECT_PRODUCTION_URL` → localhost 순. **Vercel이 주는 값에는 스킴이 없어 코드에서 `https://`를 붙인다.**

**중간에 한 번 더 틀렸던 것**: 처음 작성한 식이 `(A ?? B) ? ... : ...` 형태여서 `NEXT_PUBLIC_APP_URL`이 **참/거짓 판정에만 쓰이고 값은 버려졌다.** 로컬은 `https://undefined`, 커스텀 도메인은 오버라이드 무시. `??`가 삼항 **전체**를 감싸야 한다.

### `BETTER_AUTH_URL`은 삭제가 맞다 (런타임 검증)

코드에서 `baseURL`을 명시해도 **잘못된 `BETTER_AUTH_URL`은 여전히 빌드를 깨뜨린다** — 우리가 넘긴 건 서버 인스턴스 것이고, `authClient`는 `baseURL`이 없어 별도로 폴백을 탄다(프리렌더엔 `window`가 없다).

즉 **"있으면 된다"가 아니라 "없어야 안전하다".** 값이 있으면 폴백이 무조건 `new URL()`에 넣기 때문이다.

환경변수를 지운 상태로 실서버를 띄워 확인:

| 검증 | 결과 |
|---|---|
| 전 페이지 렌더 | 200 |
| `POST /api/auth/sign-in/anonymous` | 200, 계정 생성 |
| 쿠키로 세션 재조회 | 유지됨 |
| `DELETE /api/auth/clean` | 200 (테스트 계정 회수, 잔재 없음) |

### 배포 검증 (`snipcut-app.vercel.app`)

`og:image`가 `https://snipcut-app.vercel.app/...`로 정확히 찍혔다 — 도메인이 `snipcut-two` → `snipcut-app`으로 바뀌는 동안 **환경변수를 하나도 건드리지 않았는데** 따라왔다. 자동 도출이 의도대로 동작한 실증.

전 페이지 200 · og:image 실물 200(PNG 24KB) · `get-session` 200 · **cron 무인증 호출 401**(fail-closed 가드 배포 확인) · 브라우저 로그인 사용자 확인 완료.

### 개명하지 않은 이유

`Snipcut`이 선점됐다는 제보로 시작했으나 실체는 **미용실**과 **MS Store 스크린샷 도구**였다. 동종 SaaS가 아니고 비상업 포트폴리오라 분쟁·SEO 경쟁 모두 약해 **개명 기각**. 대신 그 스크린샷 도구가 알려준 진짜 문제(`snip` = 화면 캡처로 읽힘)는 디스크립터로 해결했다(위 항목).

---

## 의존성 취약점 34건 → 0건 (2026-08-03)

`dev` 푸시 때 GitHub이 Dependabot 44건(경로별 계수)을 보고했고 `pnpm audit`으로는 34건이었다. plan.md엔 **"`next`·`better-auth`는 이미 최신에 가까우니 단순 버전 올리기로 안 끝날 수 있다"**고 적혀 있었는데 — **틀린 추정이었다.** 셋 다 패치 릴리스가 이미 나와 있었다. 교훈은 R11.

### 도달 경로로 가른 결과 — 진짜 위험은 `next` 하나였다

34건 중 런타임에 닿는 건 `next` 9건뿐. 나머지는 전부 개발 도구 체인이다.

| 판정 | 패키지 | 근거 |
|---|---|---|
| **런타임 도달** | `next` (high 4·moderate 5) | 앱 그 자체 |
| **경로 없음** | `better-auth` (high 1) | 권고가 magic-link·email-OTP 로그인 경로인데 이 앱은 `anonymous()` 플러그인만 쓴다 |
| 빌드 타임 | `postcss` | CSS 처리. 공격에 attacker-controlled CSS가 필요 |
| 개발 전용 | `hono`·`@hono/node-server`·`valibot`·`fast-uri` | 전부 `prisma > @prisma/dev`. **`prisma dev`를 호출하는 스크립트가 저장소에 없다** |
| 개발 전용 | `brace-expansion`·`js-yaml`·`body-parser` | eslint · shadcn cosmiconfig · `@modelcontextprotocol/sdk` |

### 실측한 것 (커밋에 안 남는 것들)

- **`/_next/image` 실호출로 sharp 검증.** `next start` 후 실제 `i.ytimg.com` 썸네일을 최적화시켰다 — `200 image/jpeg`, **21011 → 14251 바이트**. 리사이즈가 실제로 일어났으므로 sharp가 돌았다는 증거다. 빌드 통과만으로는 여기까지 못 간다(빌드는 이미지 최적화를 돌리지 않는다).
- **`prisma migrate status` 통과** — `@prisma/dev`의 전이 의존을 여럿 당겼고 `@hono/node-server`는 메이저까지 넘겼으므로(1.19.x→2.0.12), 빌드 스크립트가 타는 `migrate` 경로를 따로 확인했다. `Database schema is up to date!`
- **`pnpm audit`과 GitHub의 개수가 다른 건 계수 방식 차이**다(GitHub은 경로별). 어느 쪽이든 같은 11개 패키지에서 나온다.

### 기각·보류

- **`js-yaml`을 최신 5.2.3으로 올리지 않았다** — 해소선은 4.3.0이고 상위(eslint·cosmiconfig)가 4.x API를 기대한다. 같은 이유로 `fast-uri`도 3.x에 머문다(최신 4.1.2, 해소선 3.1.4). **override는 해소된 메이저 안에 가둔다.**
- **`sharp`만 예외로 그 원칙을 깼다** — next 16.2.12가 `optionalDependencies: sharp ^0.34.5`를 선언하는데 해소선은 0.35.0이다. 즉 **상위가 아직 안 올린 케이스**라 당길 수밖에 없었고, 위험을 감수한 대신 위의 실호출 검증으로 확정했다. **next를 올릴 때마다 이 조합을 재확인해야 한다.**
- **`package.json`의 `pnpm.onlyBuiltDependencies`가 이미 죽은 설정임을 발견했지만 지우지 않았다** — 별건이고 현재 동작에 영향이 없다. 살아있는 건 `pnpm-workspace.yaml`의 `allowBuilds:`다.

### 걸린 것 — `package.json`에 쓴 overrides가 조용히 무시됐다

`pnpm.overrides`에 9건을 넣고 `pnpm install` → **`Already up to date`**. `--force`도 동일. 경고도 에러도 없다. pnpm 11에선 설정 자리가 `pnpm-workspace.yaml`로 옮겨갔고(이 저장소는 이미 `allowBuilds:`를 쓰고 있었다), **옛 자리에 쓴 값은 소리 없이 죽는다.** lockfile에 `overrides:` 섹션이 안 생긴 걸로 잡았다. → R11

---

## 기본 탐색 — 제목 검색 (2026-08-05)

「기본 탐색(정렬·검색·필터)」 중 **검색만** 출하했다. 나머지 둘을 왜 안 했는지가 이 항목의 핵심이다.

### 기각 — 큐레이터 타이프어헤드

처음 방향은 팝오버 안에서 큐레이터 이름을 치면 후보가 뜨고 골라서 ID를 얻는 형태였고, `/api/curator/search`·`useCuratorSearch`·`curatorKeys`·`useDebounce`·shadcn `popover`/`select`까지 만들었다가 **전부 지웠다.**

이유는 **라이브 검색이 서버 컴포넌트와 배타적**이기 때문이다. 타이핑마다 결과가 바뀌려면 클라이언트에서 `router.replace`로 URL을 갱신해야 하고, 그러면 `/explore`가 다시 `"use client"`로 돌아가며 URL 동기화 훅과 디바운스가 따라붙는다. 제출식 GET 폼은 그 셋을 **전부 없앤다** — 브라우저가 URL을 만들고 서버가 `searchParams`로 받는다.

> 큐레이터 필터를 다시 넣을 때 이 갈림길이 그대로 재현된다. 「제출식 유지 + 드롭다운에서 선택」이면 서버 컴포넌트를 지킬 수 있고, 「치는 대로 후보 표시」면 클라이언트로 되돌아간다.

### 기각 — 폼 라이브러리

`@tanstack/react-form` 도입을 검토하다 되돌렸다. 필드 2개·검증 규칙 0개·제출 1회짜리에 런타임 의존성을 늘릴 근거가 없다. 이 저장소에서 가장 복잡한 폼(클립 저장 — 4필드 + `endAt > startAt` 교차검증 + 필드별 토스트)도 `useState` + `safeParse`로 끝나 있다.

### 범위 밖 — 정렬

커서 페이지네이션 제약(`orderBy:{id:desc}` + `cursor:{id}`) 때문에 **정렬 기준을 바꾸면 커서가 깨진다.** 길이순은 `endAt-startAt`이 계산값이라 컬럼 추가(마이그레이션)가, 인기순은 좋아요 도입이 각각 선행이다. 근거는 `research.md`.

### 걸린 것 — 스테일 `.next`가 빌드를 죽였다

첫 `next build`가 `/_global-error` 프리렌더에서 `InvariantError: Expected workStore to be initialized. This is a bug in Next.js.`로 실패했다. `rm -rf .next` 후 재빌드하니 통과. 삭제한 `/api/curator/search`가 `.next/dev/types/routes.d.ts`에 남아 있던 것이 원인으로 **보이나 재현 확인은 하지 않았다 — 가설이다.** 라우트를 지운 뒤 빌드가 이상하면 캐시부터 지울 것.

### 검증

`next build`(`/explore`가 `ƒ Dynamic`으로 잡힘 — `searchParams` 수신 때문) · `tsc --noEmit` · `eslint .` · `vitest` 21/21 전부 통과.

**브라우저 전 항목 통과**(2026-08-05). 확인한 것: 맨몸 진입 회귀 · 제출(Enter·버튼) → `?title=` 반영 · 한글 인코딩 · 대소문자 무시 + 부분 일치 · 0건 시 「조건에 맞는 클립이 없어요」와 필터 해제 · **검색 상태에서 「더 보기」가 커서와 `title`을 함께 전달** · `/curator/[id]` 회귀 · 경계 입력 4종(빈 값·101자 초과·중복 키·없는 `curatorId`)이 500이 아니라 폴백으로 떨어지는 것.

> 페이지네이션 + 검색 조합은 `PAGE_SIZE`를 임시로 2로 낮춰 확인했다(`take: PAGE_SIZE+1`이라 클립 3개로 「더 보기」가 뜬다). 커서 방식엔 총 개수가 없어 다른 방법으로는 소량 데이터에서 재현이 안 된다.

---

## 🏁 Phase R — 계정 승격 (익명 → Google) · 종료 (2026-08-06)

### 왜 했나 — 쿠키 밖 식별자가 없으면 좋아요가 성립하지 않는다

좋아요·북마크는 「개인에게 물린 상태」인데 익명 유저의 유일한 식별자가 쿠키다. 유실 경로 넷(브라우저 변경·시크릿 모드·쿠키 삭제·30일 TTL) 중 **TTL만 우리가 만든 제약**이고 나머지 셋은 TTL을 없애도 남는다. 우회로가 없어 계정이 선행 조건이 됐다.

### 기각안

| 안 | 기각 이유 |
|---|---|
| GitHub provider | 처리방침 없이 착수 가능해 더 쌌지만 "개발자 전용 서비스" 신호를 준다. **유튜브가 구글**이라 콘텐츠 출처와 인증이 같은 생태계인 점이 결정적 |
| **익명 진입 제거, 구글만 남기기** | 작업 도중 재검토 후 기각. ① 처리방침·약관은 **구글이 요구**하는 것이라 익명을 빼도 안 없어지고 수집 대상만 100%로 넓어진다 ② 포트폴리오의 유일한 입구가 동의 화면이 된다 ③ 익명은 이미 출하돼 있어 제거가 **삭제 마이그레이션**이다 — 추가보다 되돌리기 비싸다 |
| 이관 범위 ② — 신규 판별 후 `name`·`description` 승계 | `onLinkAccount`가 신규/기존을 안 알려줘 `createdAt` 휴리스틱이 필요한데, 오판하면 **기존 계정 프로필이 파괴**된다. ①(Video만 이관)엔 그 경로가 아예 없다 |
| 기본 스코프 유지 + `mapProfileToUser`로 버리기 | **안 받는 것과 받아서 버리는 것은 다르다.** 스코프를 줄이니 동의 화면 권한 목록이 실제로 「이메일 주소」 한 줄로 줄었다(관측) |
| 로고 등록 → brand verification | 동의 화면을 **보고 나서** 확정했다. 앱 이름이 제목으로 크게 나오고 상단 구글 G가 프레임을 잡아 **로고 자리가 비어 보이지 않는다** — 얻는 게 없는데 대가는 Search Console 도메인 소유 확인이다 |
| 아바타 업로드(`image` 필드 유지) | 저장소·**탈퇴 시 파일 삭제 경로 재설계**·처리방침 개정이 딸린 독립 Phase다. 수요가 "아바타가 마음에 안 든다"면 `avatarSeed` 재굴림(마이그레이션 1개)이 답이고, "내 사진을 쓰고 싶다"일 때만 위 비용을 낸다 |

### 외부 시스템 관측 — 구글 콘솔·동의 화면

- **`Authorized domains`가 `*.vercel.app` 공용 서브도메인을 받는다** → 커스텀 도메인이 선행 조건이 아니다
- **게시(Testing → Production) 시 심사 요구가 없다** — non-sensitive 스코프만 쓰면 verification이 불필요하다는 문서 서술이 동작으로 확인됐다
- **미인증 앱 경고 화면이 없다.** 계정 선택 → 곧바로 동의 화면이고 "고급 → 안전하지 않음" 인터스티셜을 거치지 않는다. 포트폴리오 방문자에게 마찰이 없다는 뜻
- 동의 화면 권한 목록은 **「이메일 주소」 한 줄**. 이름·프로필 사진 없음. 처리방침·약관 링크가 함께 표시되고, **눌러서 `/privacy`·`/terms`에 실제로 도착하는 것까지 확인했다**(2026-08-13). 콘솔에 박힌 주소라 오타가 나도 화면상으론 정상으로 보인다 — 게다가 `snipcut.vercel.app`(`-app` 누락)은 **제3자 점유**라 잘못 적으면 방문자를 남의 사이트로 보낸다. 주소를 바꾸면 이 클릭을 다시 할 것
- **로고를 등록하면 심사 대상이 된다**(콘솔 제출 요건 문구). 그래서 비워뒀다
- **Preview 배포에선 구글 로그인이 안 된다** — redirect URI는 완전 일치여야 하는데 Vercel Preview 도메인은 배포마다 바뀐다. 검증은 로컬(`:8080`)과 프로덕션에서만
- **better-auth는 `GOOGLE_CLIENT_ID` 같은 env를 자동으로 읽지 않는다**(1.6.25 dist 전수 확인). 이름은 우리가 정하고 코드가 명시적으로 넘긴다. 누락돼도 빌드는 통과하고 **버튼을 누르는 순간** 터진다

### 검증 — 프로덕션 DB 실측 (2026-08-06)

여러 창을 겹쳐 테스트하다 상태가 섞여 **한 번 판정 불가에 빠졌다.** "승격이 안 일어난 것"과 "무관한 익명 세션의 잔재"가 같은 출력을 냈기 때문이다(R10). **익명 유저의 전체 id를 먼저 못 박고 단계마다 스냅샷을 찍는** 방식으로 바꾸고 나서야 결론이 났다.

- **승격** — 못 박은 익명 id가 DB에서 소멸 · 클립이 소셜 유저로 이관 · **video 총계가 한 번도 줄지 않음**(Phase R 최대 위험이던 cascade 파괴 없음)
- **두 번째 승격**(이미 이름을 가진 계정에 추가 승격) — 이름 `Anonymous 2589` 유지 · 클립 1→2 합산 · **`User.updatedAt`이 생성 시각에서 불변**. 유저 행에 쓰기가 아예 없었다는 뜻이라, `mapProfileToUser`가 신규 생성에만 반영된다는 소스 판독의 확증이다
- **재로그인** — 새 세션만 추가되고 `updatedAt` 불변
- **탈퇴** — 계정·클립 cascade 소멸
- **`Account.scope = openid,https://www.googleapis.com/auth/userinfo.email`** — `profile`이 없다. 스코프 축소가 설정이 아니라 **구글이 실제로 승인한 결과**로 확인됐다

> 이관을 증명한 결정적 관측: **클립이 소유자보다 7초 먼저 생성된 행**. 존재하지 않는 유저는 클립을 만들 수 없으므로 "소셜로 로그인한 뒤 새로 만들었다"가 배제된다. 개수만 세면 이 판별이 안 된다.

### R-1에서 드러난 것 — 배포된 처리방침이 코드와 달랐다

승격을 붙이려 처리방침을 열었더니 **이미 틀린 서술이 두 개** 있었다.

- *"접속 IP 주소와 User-Agent를 저장합니다"* — `disableIpTracking: true`라 **IP는 저장하지 않는다.** 하지도 않는 수집을 선언하고 있었다
- *"공개로 설정한 클립은 계정 활동과 무관하게 보존됩니다"* — cron 조건이 `video: { none: { isPublic: true } }`라 거르는 단위가 **클립이 아니라 계정**이다. 공개 클립이 하나라도 있으면 그 계정의 **비공개 클립까지** 남는다. 실제보다 적게 보존한다고 말하고 있었다

문서는 코드를 서술만 하면 되는데, **그 서술이 낡았는지 아무도 확인하지 않는다**는 게 이번 교훈이다. 법적 문서라 더 그렇다.

### 유지 규칙 — 후속 작업의 전제

- **`overrideUserInfoOnSignIn`을 켜지 말 것.** 켜면 재로그인마다 구글 프로필이 `name`을 덮어써 사용자가 정한 닉네임이 초기화된다(`oauth2/link-account.mjs:67`)
- **`onLinkAccount`의 가드 2줄을 지우지 말 것.** 플러그인의 동일 가드는 이 훅 *뒤*에 실행된다(`anonymous/index.mjs:153-155`) — 삭제 주체를 우리로 가져오면서 그 보호가 사라졌다
- **R11의 취약점 기각 근거가 좁아졌다.** better-auth 권고를 *"magic-link·email-OTP 경로인데 이 앱은 `anonymous()`만 쓴다"* 로 기각했었는데, 소셜 provider가 붙어 그 근거를 재사용할 수 없다
- **스코프를 늘리면 심사 면제가 뒤집힌다.** 지금 면제된 건 `openid`·`email`이 non-sensitive라서다. 사용자의 유튜브 계정 데이터에 접근하는 스코프를 붙이면 verification이 걸린다(공개 영상 메타데이터는 API 키라 무관 — 「길이순 정렬」 백로그는 여기 안 걸린다)

---

## 좋아요 (2026-08-06 ~ 2026-08-12)

V-3 진단의 남은 갈래. 스키마·API·낙관적 갱신은 커밋에 있다. 여기 남기는 건 그 밖의 것.

### 범위가 도중에 바뀌었다 — 목록·상세 양쪽 → 상세 전용

계획서는 `ClipCard`·`ClipViewer` 둘 다에 하트를 붙이는 것이었고 실제로 목록 카드부터 붙였다. **쓰다 보니 자리가 틀렸다** — 좋아요를 누를 자리는 **영상을 실제로 볼 수 있게 되는 곳**이지, 썸네일만 보이는 목록이 아니다. 카드에서는 클릭을 떼고 하트+카운트를 표시 전용으로 남겼다(카운트만 있으면 무슨 숫자인지 모른다).

같은 판단에서 **내 클립은 좋아요할 수 없게** 했다. 자기 표를 자기가 올리는 데 값어치가 없다. — **하루 뒤 뒤집었다**(아래).

부수 효과로 카드에서 작성자(아바타+이름)도 뺐다 — 목록을 가볍게 하고 작성자는 상세에서만 보여준다. 이 때문에 `/explore`에서 큐레이터 페이지로 가는 길이 **카드 → 상세 → 큐레이터**로 한 단계 늘었다(의도).

### 자기 클립 금지 → 해제 (2026-08-13) — 값어치만 재고 비용을 안 쟀다

기각 근거였던 「자기 표를 자기가 올리는 데 값어치가 없다」는 **값어치**를 잰 문장이지 **비용**을 잰 문장이 아니었다. 청구서는 다음 작업에서 왔다 — 익명→구글 승격의 좋아요 이관을 설계하다 보니 **금지가 유일한 원인인 단계**가 통째로 하나 붙었다. 클립이 새 주인에게 이관되면서 「내가 내 클립을 좋아요한 상태」가 만들어지는데, 그 행은 조회에서 배제되므로 **영원히 취소할 수 없다**.

금지가 받고 있던 값을 세어보니 이랬다:

- 승격 이관의 정리 단계 하나 (조회 + `deleteMany` + 재계산 대상의 절반)
- **취소 불가 행이라는 결함 클래스** — 한 번 생기면 사용자가 손쓸 방법이 없다
- `ClipViewer`의 소유자 분기, 그리고 소유자 화면에서만 하트 빨강이 "내가 눌렀다"가 아니라 **"누가 눌렀다"**를 뜻하던 이중 의미
- 「내 클립은 404」라는 API 규약 — 좋아요 라우트에만 있던 예외

대가는 `likeCount`에 자기 표 1개가 섞이는 것 하나다.

진지한 반론은 있었다 — 클립이 적은 서비스에서 +1은 상대적으로 크고, 인기순 정렬이 붙으면 신호를 오염시킨다. 다만 인기순은 커서 재설계 때문에 **착수 미정**이고, 그때 해법도 금지가 아니라 정렬 쿼리에서 자기 표를 빼는 쪽이 자연스럽다. **아직 없는 기능을 위해 지금 정리 단계를 만드는 건 YAGNI다.**

업계 표준도 허용 쪽이다(유튜브·인스타그램·트위터 전부 자기 게시물에 좋아요가 된다). 되돌리는 비용은 **마이그레이션 0, 코드 3곳**이었다 — 승격 이관 코드를 쓰기 **전에** 뒤집은 것이 값의 대부분이다.

### 외부 시스템 관측 — 도구가 통과시킨 것들

이번 작업에서 **도구가 초록불인데 코드가 틀린** 경우가 네 번 나왔다. 교훈은 R12.

| 관측 | 확인 방법 |
|---|---|
| **`tsc`는 Prisma 인자 오타를 못 잡는다.** `include`에 없는 키를 넣어도 exit 0. 런타임에는 `PrismaClientValidationError` | 임시 프로브 파일에 없는 키를 넣어 `tsc` exit 0 확인 → 같은 파일에 일반 타입 오류를 넣으니 정상 검출(검사 대상은 맞음) → 실제 클라이언트로 쿼리를 돌려 validation error 재현 |
| **`prisma validate`는 required 필드의 `SetNull`을 에러가 아니라 경고로 낸다.** 경고와 `valid 🚀`를 **함께** 출력하고 마이그레이션도 그대로 생성·적용된다 | `Like.video`에 `SetNull`을 걸었더니 `ON DELETE SET NULL`이 NOT NULL 컬럼에 생성됨. 되돌리는 마이그레이션으로 복구 |
| **`NextResponse.json`이 `any`라 응답 키 오타가 타입 검사를 통과한다.** `isLked`로 나가도 tsc 0 | 커밋 전 diff 육안 검토에서 발견. `initialData`로 시드된 첫 화면은 멀쩡하고 **재조회가 실제로 일어날 때만** 하트가 풀리는 형태라 클릭 테스트로는 안 잡혔다 |
| **이 저장소 eslint에는 `no-unused-vars`가 없다.** 죽은 import도, 정의만 하고 아무도 안 부르는 함수도 조용히 통과 | 핸들러를 지운 뒤 남은 import 4개 · 배선을 빼먹은 `patchClipDetail`이 둘 다 lint 0으로 통과 |

**Next 라우터 캐시**: 뒤로가기·앞으로가기는 라우터 캐시의 **옛 RSC 페이로드**를 재사용한다(`restore-reducer.js`가 `FreshnessPolicy.HistoryTraversal`로 탄다). `staleTimes.dynamic`은 이미 기본 `0`이라(`config-shared.js`) 설정으로 조일 여지가 없다. 서버 컴포넌트가 넘긴 props를 `useState` 시드로 쓰면 마운트마다 그 낡은 값으로 되감긴다.

**`tsconfig.tsbuildinfo`는 조용히 낡는다** — 파일을 지운 뒤에도 같은 타입 에러가 계속 나와 원인을 찾았는데, `incremental: true`의 캐시가 옛 에러를 재생하고 있었다. 캐시를 지우니 즉시 통과. R10의 "읽기가 성공했다고 값이 최신인 건 아니다"와 같은 구조다.

### 기각안

| 안 | 기각 이유 |
|---|---|
| `router.refresh()`로 상세 갱신 | 2줄이면 되지만 **좋아요마다 RSC 왕복**(세션 조회 + DB 조회)이 붙는다. 캐시를 정본으로 두면 왕복이 0이고 목록과 규약도 하나로 모인다 |
| 목록 카드에서도 좋아요 유지 | 위 「범위가 바뀌었다」 |
| `PublicClip`을 목록용/상세용으로 분리 | 카드에서 작성자를 빼면서 `/api/video/public`의 `user` 조인은 **소비자가 0이 됐다**(상세는 서버 컴포넌트가 직접 조회한다). 지우려면 타입을 쪼개야 하는데 품에 비해 이득이 작아 **조인을 남겨뒀다** — 다음에 목록 응답을 손볼 때 함께 처리할 것 |

### 검증

- 브라우저 3케이스 — 비로그인 클릭(토스트만, 로그아웃 안 됨) · 로그인 클릭(반영 + 새로고침 유지 + 재클릭 취소) · `/explore` 복귀 시 목록 카운트 일치. **뒤로가기 유지**까지 확인
- `tsc` 0 · `eslint` 0 · 테스트 21건 · `prisma migrate status` up to date

> 당시 4번째 케이스였던 「내 클립 — 버튼 없이 카운트만」은 2026-08-13 금지 해제로 무효다. 그 자리는 이제 **누를 수 있는 버튼**이고, 같은 날 브라우저로 재확인했다(버튼 표시·토글·`/explore` 카드 하트 동기화·비공개 클립 404 유지).

### 잔재

- ~~**DB의 자기 좋아요 행**~~ — **해소**(2026-08-13). 금지가 풀리면서 그 행들은 그냥 정상 행이 됐고 사용자가 직접 취소할 수 있다. `likeCount`도 이미 그 행을 세고 있었으므로 보정할 것이 없다

---

## 승격 이관에 좋아요가 빠져 있었다 (2026-08-13)

좋아요 작업을 커밋한 뒤 검토하다 나온 결함. **Phase R의 `onLinkAccount`는 클립만 옮기고 있었다** — 좋아요는 그때 없던 테이블이고, 뒤에 추가되면서 이 자리를 아무도 안 봤다. 승격하면 그 사람의 표가 전부 `SetNull`로 고아가 되어 **본인이 취소하지 못하고, 하트가 꺼져 보이니 다시 눌러 중복 계상**됐다. 익명 우선 앱이라 이건 엣지가 아니라 정상 경로다.

플러그인이 이관 모델을 강제한다는 것, 그리고 「사용자 소유 테이블이 늘면 이 훅도 늘어난다」는 규칙은 `research.md` 인증 절에 있다. **북마크가 정확히 같은 자리를 밟는다.**

### 순서를 바꿔서 일이 절반이 됐다

처음 설계한 이관은 5단계였다 — 클립 이관 · 충돌 탐지 · 표 이관 · **자기 좋아요 정리** · 재계산. 그중 넷째는 「자기 클립 좋아요 금지」가 **유일한 원인**이었고(클립이 새 주인에게 가면서 자기 표가 만들어지는데 조회에서 배제돼 취소 불가), 그걸 보고 **금지를 먼저 해제**했다(위 절). 그러자:

- 4단계가 통째로 사라졌다
- **순서 제약도 사라졌다** — 원래 「자기 좋아요 판정은 클립 이관 뒤에」가 필수였는데, 이제 `video.userId`를 볼 일이 없다
- 남은 형태는 「걷어내고 다시 심고 센다」 하나다

**금지 해제를 이관 코드보다 먼저 한 것이 이 작업에서 값의 대부분이다.** 순서를 반대로 했으면 4단계를 쓰고 나서 지웠다.

### 기각안

| 안 | 기각 이유 |
|---|---|
| 원시 SQL 3문(`DELETE … USING … RETURNING` + `UPDATE`) | 왕복은 최소지만 저장소에 원시 SQL이 **아직 0건**이고, 컬럼명 오타를 `tsc`가 못 잡는다. **틀리면 계정과 클립이 날아가는 자리**라 읽히는 쪽을 택했다. 한 사람의 표는 많아야 수십 행이라 왕복 차이가 의미 없다 |
| `likeCount`를 ±1 산술로 조정 | `groupBy` 재계산이면 **음수로 갈 경로가 원천적으로 없다**. 쿼리 하나 더 붙는 값이 있다 |
| 익명 계정을 지우지 않고 남기기 | 이관 자체가 필요 없어지지만 유령 계정이 쌓이고, TTL 크론이 그걸 지울 때 **같은 문제가 그대로 돌아온다** |
| 고아 행 복구 | 이미 생긴 `userId IS NULL` 행은 주인을 알 수 없고 **크론 삭제분과 구분되지 않는다.** 집계 신호로 그대로 둔다 |

### 검증 — 심고 → 돌리고 → 롤백

`onLinkAccount`는 export되지 않아 직접 못 부른다. 그래서 **트랜잭션 하나 안에서 데이터를 심고, 훅의 쿼리 시퀀스를 그대로 돌리고, 확인한 뒤 일부러 throw해 되감는** 프로브를 썼다. 어느 DB를 가리키든 아무것도 남지 않아 안전하다(롤백 후 잔재 0으로 확인).

세 케이스 전부 통과 — ① A만 좋아요한 클립: N으로 이관, `likeCount` 불변 · ② A·N 둘 다 좋아요: 행 1개로 합쳐지고 2→1 · ③ A 소유 클립을 N이 좋아요: 소유자만 바뀌고 표는 유지. 고아 표 0, 익명 계정 삭제, 세 클립 모두 `likeCount === COUNT(Like)`.

**③이 재계산 대상 목록(`anonIds`)에 아예 안 들어간 것**이 금지 해제의 효과가 실측된 지점이다. 금지가 살아 있었다면 여기서 찾아 지우고 카운트를 내리는 단계가 돌았다.

> ⚠️ **이 프로브가 덮지 못하는 것**: 시퀀스를 **복사해서** 돌린 것이라 배선(훅이 실제로 불리는지, `anonId`/`newId`가 기대한 값인지)은 검증되지 않는다. 그쪽은 구글 로그인을 실제로 태워서 확인했다.

### 리뷰에서 남았던 2건 — 하나는 실재, 하나는 가설 기각

커밋 후 검토에서 나온 항목 둘을 뒤늦게 처리했다. 결과가 갈렸다.

**① 멱등 no-op이 낡은 카운터를 내보냈다 (실재 → 보수).** 가드 조회에서 읽은 `likeCount`를 트랜잭션 끝까지 들고 가 no-op 경로의 응답으로 썼다. 그 사이 남이 누르면 값이 어긋나고, 클라이언트는 그걸 "서버 확정값"으로 믿고 낙관적 값을 덮으므로 **카운트가 오히려 뒤로 간다.** 트랜잭션 안에서 「가드 읽기 → 남이 누름 → no-op」을 만들어 재현했다 — **옛 코드 1 · 새 코드 2 · 실제 표 2**.

> 고칠 자리를 찾는 데 **주석이 먼저 걸렸다**. "응답에는 최신 likeCount가 실려야 한다"고 선언해놓고 실제로는 시작 시점 값이 나가고 있었다 — 버그를 정당화하는 문장이라 코드보다 눈에 띄었다.

**② `/clip/[id]`가 `getSession` 때문에 캐시에서 빠졌다 (가설 → 기각).** `getSession`을 뺀 채 빌드해 비교하니 빌드 표(`ƒ`)도 `prerender-manifest`의 `routes`·`dynamicRoutes` 부재도 **완전히 동일**했다. 이 라우트는 동적 세그먼트인데 `generateStaticParams`가 없고 데이터도 Prisma 직접 조회라 **원래부터 풀 라우트 캐시에 들어간 적이 없다.** 세션 조회를 얹은 비용은 캐시가 아니라 조회 그 자체뿐이고, 그건 `isLiked`가 요구하는 값이다. **다시 제기하지 말 것.**

### 고아 행 실측 — 0건, 다만 "결함이 없어서"가 아니다

`.env`의 `DATABASE_URL`은 **프로덕션**이고(로컬 전용 DB가 따로 있는 게 아니다), 실측 결과 `Like` 전체 0 · 고아 0 · `likeCount` 어긋난 클립 0 · `User` 0이었다.

**이 0은 결함이 없었다는 뜻이 아니다** — 같은 날 DB를 비웠기 때문이다. 승격을 이미 거친 사람이 있었다면 그 표는 `userId IS NULL`로 남아 있었을 것이고, **크론 삭제분과 구분되지 않아 복구도 불가능했다.** 앞으로 생길 일이 없어졌을 뿐 과거가 깨끗했던 건 아니다.

> `User`가 0이라 프로덕션이 아닌 줄 알고 한동안 "로컬 DB"로 판단했다. **행이 없다는 것과 DB가 다르다는 것은 다른 명제인데 하나로 읽었다** — R10의 "한 신호가 여러 원인을 가리키면 결론짓지 말 것" 그대로다.

---

## 📖 배경 서사 아카이브 (plan.md에서 이관, 2026-07-27)

> plan.md 슬림화로 옮겨온 경위·결정 기록. 진행 중 작업은 `plan.md`.

### 범위 결정 — "최소 데모 먼저" (2026-06-10)

스파인 전체가 아니라 **A + J만 먼저 출하**해 "공유되는 클립 앱"을 빠르게 띄운다. 차별점 M(집계)·N(검색·AI)은 데모 배포 후 재결정.

**진행 경과**: Phase U(2026-06-17) → SWR→React Query 전환(2026-06-23) → Phase A 백엔드·프론트 전체(~2026-06-29) → 공개 페이지 디자인 폴리시 D0~D6(2026-06-30) → Phase J(2026-07-02) → Phase P 데모 배포(2026-07-20, Vercel 기본 도메인). **A+J+P 범위 종료** → G 착수.

### Phase A 확정값 (후속 Phase 전제 · 현재 값은 `research.md`)

TTL 30일 비활성 · `/explore` 최신순(`id desc`) · 비활성 판정 = 최신 `Session.updatedAt` · 공개 기본값 `false`(opt-in) · 라우트 키 = DB `id`.

### V-3 진단 — 콘텐츠·기능 깊이 부족 (2026-07-20)

**사용자 진단**: 디자인 밀도가 아니라 **콘텐츠가 부족**한 것. "보여주는 것만 구현해서" 만들다 만 느낌. 두 갈래 — ① 목록이 늘어나면 **탐색 기능**이 필요하다 ② **클립이 담는 정보**가 더 있어야 한다(좋아요, 올린 사람 등).

`product.md`가 Direction A 착수 시점에 이 결과를 예고해뒀다:

> "Direction A의 /explore는 프로필 없이는 **'누가 올린 클립인지 모르는 피드'**가 된다. A를 구현한 직후 자연스러운 다음 단계." — `product.md` Direction G

즉 "올린 사람이 누구인지" = **Direction G**이고 문서상 이미 "A 직후"로 지목돼 있었다. 배포 후 실사용이 이를 독립적으로 확인 → **G의 우선순위가 M·N보다 앞선다**(M·N은 G가 깔려야 의미가 붙음).

처분: 올린 사람 → **Phase G로 착수**(`User.name` 재사용, `User.description`만 추가) · 원본 영상 링크·생성 시각 → **즉시 완료**(위 V-3 즉시 개선) · 좋아요 → **미결정**(`plan.md`) · 설명·태그 → Direction N 전제.

### Phase P cron 인증 — fail-closed 가드 (2026-07-20)

옛 인라인 비교는 `Bearer ${process.env.CRON_SECRET}`와 **문자열 비교**라, 변수가 비면 기대값이 리터럴 `"Bearer undefined"`가 됐다 → 헤더 없는 요청은 401이지만 `Bearer undefined`를 보내면 **삭제 API가 열렸다**.

- `isAuthorizedCron()`(`lib/cron-help.ts`)으로 분리, `!secret`이면 비교 전에 즉시 거부 → 시크릿 미설정 시에도 뚫리지 않음. vitest 6건 추가.
- **취약 실재 확인**: 옛 비교를 재현해 대조 → `oldCheck("Bearer undefined", undefined) === true`. 가정이 아니라 실제로 열려 있던 게 맞았음(R6).

### 내 프로필 재구성 — `/settings` → `/me` (2026-08-13)

**서사**: 「내 프로필」이 **나에 관한 원본**(계정+프로필+내 클립 전체), `/curator/[id]`는 **거기서 공개분만 추린 투영**. 이 모델을 자리로 만든 작업이고, 북마크가 놓일 자리를 여는 게 목적이었다. **범위 "이사만"을 끝까지 지켰다** — 새 기능은 「공유 페이지 열기」 하나뿐이고 그것도 기존 라우트로 가는 통로다.

**이사 중 가드가 두 번 어긋났다.** 둘 다 코드 리뷰에서 잡혔고 `tsc`·`eslint`는 두 번 다 초록불이었다(R12).

| 회차 | 증상 | 원인 |
|---|---|---|
| 1 | 비로그인 방문자에게 「데이터 삭제하고 탈퇴」가 보임 | GNB에선 `session.isLoggedIn &&` 안에 있었는데 **가드를 안 데려왔다** |
| 2 | **구글 연결 계정이 탈퇴 불가** | 고치면서 가드를 `isAnonymous` 분기 **안**으로 넣었다 — 한 칸 더 좁아짐 |

> 2회차가 더 나빴다. 처리방침이 *"구글 연결 계정은 자동 삭제 대상이 아니며 탈퇴 시까지 보관"* 이라 **TTL이 안 잡는 계정의 유일한 삭제 수단이 그 버튼**이다. UI 회귀가 아니라 선언한 권리가 사라진 상태였다. → 검증 항목에 **「양쪽 분기에서 탈퇴에 도달하는가」**를 넣은 이유.

**`Clip`의 암묵 전제 해체(R5 재발)**: 재생 버튼이 `useVideoControl().loadClip`을 직접 잡고 있어 플레이어 없는 `/me`에선 무반응이었다. `onSelect` 명시 주입으로 바꿨는데 **1차 시도에서 prop 타입만 추가하고 배선을 안 했다** — 호출자가 값을 넘기고 컴포넌트가 버리는 상태였고, 타입도 린트도 잡지 못한다(구조분해를 안 했으니 미사용 변수가 아니다). **`useVideoControl` import까지 지워야 비로소 린트가 회귀를 잡는다.**

**디자인 — 컨테이너 언어 3종을 1종으로**: 이사 직후 페이지에 `<Card>`(계정) · `border` `<section>`(프로필) · 맨 블록(탈퇴)이 섞여 있었다. 2026-06-24 결정(「여백 확대 · 하어라인 보더 · 소형 캡스 라벨」)이 이미 답이었고, 소캡스 라벨은 홈 「저장 목록」에 실물이 있어 **같은 클래스 문자열을 재사용**했다. `Card` 계열을 전부 걷어냈다.

- **섹션 순서를 plan.md와 다르게 갔다** — 계정→프로필→클립이 아니라 **프로필 → 내 클립 → 계정**. 탈퇴를 스크롤 끝에 두어야 "오조작 거리를 늘린다"는 이사 명분이 배치로도 실현된다.
- **폭 `max-w-lg` → `max-w-3xl`**: 32rem엔 클립 행의 액션이 안 들어간다. `/explore`의 `max-w-7xl`은 폼에 과하다.

**기각 2건**

- **「투영의 원본」안** — `/curator/[id]`와 같은 머리 모양을 쓰고 클립을 **그리드**로 까는 안. 모델이 UI에서 읽히지만 관리 액션(공개 토글·삭제)이 그리드 카드에 안 붙고 `ClipCard`(공개용)와 `Clip`(관리용)이 별개라 **"이사만" 범위를 깬다.** 머리 블록만 빌려왔다.
- **탈퇴를 색으로 표시하는 안** — `--primary`와 `--destructive`가 **명도 동일·색상 1.3° 차**(`oklch(0.577 0.241 26)` / `oklch(0.577 0.245 27.325)`)라 눈으로 구분이 안 된다. 이 시스템에선 위험 신호를 **배치와 문구**로 준다.

**탈퇴 후 `push` → `replace`**: 종착 동작이라 지운 계정의 페이지를 히스토리에 남기지 않는다. 뒤로가기가 되감기지 **않는 이유는 구조적**이다 — `withdraw()`가 부르는 `signOut()`이 better-auth의 모듈 레벨 스토어를 비우므로 라우터 캐시와 무관하게 로그인 분기로 안 간다(좋아요 지뢰와 같은 질문, 다른 답).

**브라우저 검증 (7항목 전부 통과)**: `/me` 3섹션 구조 · 프로필 저장 시 머리 블록 즉시 반영 · 클립 행 「↗」가 공개분에만 뜨고 토글에 즉시 반응 · **홈 재생 버튼 회귀 없음** · `/curator/{내 id}`에만 「프로필 편집」 · **익명·구글 양쪽 분기에서 탈퇴 도달·삭제·홈 이동** · 320px 레이아웃.

**부수 발견 3건** → 전부 `plan.md` 📦로 등록: 쿼리 키에 사용자 없음(로그인 경계에서 캐시 누수, `clear()`로 증상만 차단) · `/curator/[id]` main 패딩 누락 · `CustomSpinner`의 죽은 토큰 2개 + 문법 오류 path.

---

## B-0 — 익명 이탈 경로 통합 (세부, 2026-08-14)

북마크의 선행 작업. 익명 계정에서 로그아웃이 **가역적이지 않다**는 것(쿠키가 유일 식별자 → 누르면 계정에 영영 못 돌아가는데 데이터는 남는다)이 출발점. 현재 동작·지뢰는 `research.md`, 교훈은 `rules.md` R14.

### 착수 전 합의를 두 번 뒤집었다 — 둘 다 뒤집는 쪽이 옳았다

**① 다이얼로그에 클립 개수를 보여주기로 했던 것을 기각.** 「저장한 클립 N개(공개 M개)가 삭제됩니다」로 정하고 파생 규칙까지 다 세워둔 상태였다 — 개수 훅 호출, `retry:false`라 「모름 vs 0개」를 구분하는 법, 문구 4분기, 훅에 `enabled` 가드를 다는 권고까지.

전부 필요 없었다. **`/me`는 「내 클립」 섹션이 「계정」 바로 위**고 각 행에 공개 스위치가 붙어 있다 — 사용자는 방금 그 목록을 스크롤해 지나왔다. 다이얼로그가 개수를 다시 말하는 건 몇백 px 위의 반복이고, **화면 어디에도 없는 정보는 「공유 링크가 끊긴다」는 결과 하나뿐**이었다. 그건 조건 없이 참이라 분기가 필요 없다.

> **상위 결정을 뒤집으면 하위 규칙은 논박할 필요 없이 소멸한다.** 파생 규칙 6개가 「문장에 숫자를 넣겠다」 하나에 매달려 있었다. 규칙이 늘어날 때 「이게 전부 어디서 나왔나」를 거슬러 보는 게 싸다.
>
> 부수: **괄호로만 치면 숫자를 보여주는 이유가 사라진다.** 「(공개 3개 포함)」은 「내 클립 중 3개가 공개였구나」에서 멈추고 정작 알려야 할 결과를 전달하지 못한다. 결과를 문장으로 쓸 거면 숫자는 잉여다.

**② 「접근성이라 나중에」로 미뤘던 `promoteRef`를 즉시 채택.** 다이얼로그의 승격 링크가 닫히기만 하고 포커스를 옮기지 않으면, 키보드 사용자는 Shift+Tab으로 거슬러 올라가야 했다. 접근성 항목 하나로 보고 미뤘는데 — 링크가 닫기만 하면 **「구글 계정 연결하러 가기」라는 라벨이 하지 않는 일을 약속한다.** 그러면 A안(링크)이 C안(문구만)보다 나쁘다. C는 약속을 안 하니까. → `rules.md` R14

### 기각한 안

| 안 | 기각 이유 |
|---|---|
| 다이얼로그에서 바로 `loginWithGoogle()` | ① **확인이 해소되지 않은 채 페이지가 떠난다** — `AlertDialog`는 이지선다인데 리다이렉트는 세 번째 출구다 ② **구글에서 취소하고 돌아오면 갈 곳이 없다** — 익명 세션 그대로, 다이얼로그는 닫힌 채. 나가려던 의도도 연결하려던 의도도 흔적이 없다. `callbackURL`을 `/me`로 바꾸는 건 기본 인자로 피할 수 있어 진짜 비용이 아니었다 |
| 승격 유도를 문구로만 (링크 없음) | A와 델타가 링크 하나뿐인데 A가 사실상 공짜 |
| 개수 미확정 시 실행 버튼 비활성 | 이 작업의 명분이 **데이터 제어권**인데 부수 쿼리 실패로 이탈을 막으면 정면 모순 |
| 익명 이탈 수단을 GNB에 그대로 두기 | 익명에게 GNB에 놓을 수 있는 건 「나가기」(=삭제)뿐인데, 파괴적 액션을 최상단 상시 노출 자리에 두는 건 `/me` 이사 때 이미 기각한 방향. **대신 「계정」 링크로 이동만 시킨다** — 이동은 파괴가 아니라 오조작 거리 원칙과 충돌하지 않는다 |

### 검증 (브라우저 실물)

- **취소가 둘일 때 초기 포커스** — 본문 승격 링크와 푸터 「취소」가 둘 다 Radix `Cancel`인데, 초기 포커스는 **푸터가 받는다.** controlled `open`으로 돌릴 필요 없었다
- **「연결하러 가기」 → `GoogleButton` 포커스 + 스크롤** 동작 확인. `focus()`가 스크롤까지 해준다
- ⚠️ **GNB 조건이 뒤집혀 들어간 것을 코드 리뷰로 잡았다**(`session.isAnonymous &&` → 익명에게만 로그아웃이 보이고 구글에서 사라짐, 의도와 정확히 반대). **불리언 하나가 두 사용자군을 동시에 뒤집는 자리**라 타입·린트·테스트가 전부 통과한다

### 파생 — 문서 위생 검사를 훅으로 승격

AGENTS.md 문서 규칙이 스스로 *"기계로 강제할 수 있는 규칙은 문서가 아니라 린트로 옮긴다"* 고 말하는데 정작 문서 규칙 자신이 기억에만 의존하고 있었다. 실제로 이 작업 중 `plan.md`가 종료된 절을 80줄 이고 있었고 아무도 못 잡았다. → `scripts/docs-check.mjs`(Claude Code 훅)

- **죽은 참조 검사는 `plan.md`만 본다.** `done.md`·`rules.md`는 과거를 서술하는 게 정상이라(삭제된 `nicknameForm.tsx`, 개명 전 `Header.tsx`) 전 문서로 걸면 12건이 즉시 뜬다 — 그러면 배우는 건 규칙이 아니라 **경고를 무시하는 법**이다. 한정 후 0건
- **exit 2가 계약이다** — Claude Code는 exit 2일 때만 stderr를 모델 컨텍스트로 되돌린다. exit 0으로 출력하면 아무도 읽지 않는다
- 이 절을 `plan.md`에서 걷어내게 만든 것도 그 훅이다(체크박스 9건 전부 닫힘 → exit 2)

## Phase B — 북마크 (세부, 2026-08-14 ~ 08-19)

**서사** — 좋아요와 테이블 모양이 같아서 "복사하면 된다"로 시작했는데, 실제로는 **빼는 작업**이었다. `likeCount` 같은 비정규화 카운터가 없다는 것 하나가 트랜잭션·`count` 분기·서버 확정값 덮어쓰기·목록 캐시 순회를 통째로 지웠다. 좋아요 라우트가 95줄, 북마크 토글이 47줄인 게 그 차이다. **「좋아요 = 공개 신호 / 북마크 = 개인 보관」이라는 한 줄이 코드 절반을 결정했다.**

### 검증 3라운드

| 라운드 | 방법 | 결과 |
|---|---|---|
| B-2 승격 이관 (08-18) | 프로덕션 DB에 프로브 — 심고 → 훅 시퀀스 복사 실행 → 확인 → throw로 되감기 | 3케이스 통과, 잔재 0. **반증 실행(이관 블록만 제거)에서 ①②는 무너졌는데 ③만 통과** → 케이스 ③은 누락을 못 재는 케이스다 |
| B-3 라우트 (08-19) | 브라우저 실호출 | 토글 200 · 멱등(연타·재토글에 500 없음) · 목록 응답에 `likes` 없음(경계 `parse`가 걷어냄) · `/me` 보관함 반영 |
| B-2 실배선 (08-19) | 구글 로그인 실제 태우기 | 익명으로 북마크 → 승격 → 보관함 유지 확인. 프로브가 시퀀스를 *복사해서* 돌린 것이라 훅이 실제로 불리는지는 안 덮였던 구멍이 이걸로 닫혔다 |

⚠️ **B-3은 `tsc`가 네 번 연속 exit 0인 채로 진행됐다** — Prisma `where`의 없는 키 · `include` 한 층 얕은 중첩 · `Bookmark`에 없는 관계 · `parse`에 엉뚱한 객체. 전부 런타임에서만 드러났다. 도구별 사각지대의 조건은 `rules.md` R12.

### 기각 7건

| 기각한 것 | 이유 |
|---|---|
| `bookmarkCount` 비정규화 컬럼 | 공개 집계가 아니라 셀 이유가 없다. 카운터가 생기는 순간 트랜잭션·멱등·되감기가 통째로 딸려온다 |
| `POST`/`DELETE` 분리 | 좋아요와 모양이 갈리고 훅이 둘로 는다. `PATCH` + 멱등 하나로 「북마크 상태로 만들어줘」가 표현된다 |
| `BookmarkToggleResult` 응답 타입 | 멱등이라 `isBookmarked`를 되돌려줘도 정보량이 0이고 `videoId`는 mutation 변수에 이미 있다. `{ result: true }`는 `DELETE /api/video/[id]`와 같은 규약이라 예외가 아니다 |
| `Video` 기준 목록 조회 | 「담은 순서」를 낼 수 없다 — 생성된 타입 실측(7.8.0): to-many는 `_count` 집계로만 정렬된다. 결과가 한 겹 감싸이는 건 `bookmark.findMany` 기준의 대가다 |
| 목록 캐시 직접 조작 | 서버의 `Bookmark.id` 순서를 클라이언트가 흉내내게 된다. 평면 쿼리라 `invalidateQueries` 재조회가 싸고, 무한스크롤이 아니라 좋아요의 기각 근거가 안 붙는다 |
| 낙관적 갱신 헬퍼의 제네릭 | 좋아요는 목록·상세 두 타입에 쓰여 제네릭이 필요했지만 북마크는 상세뿐이다. **그리고 제네릭이 초과 프로퍼티 검사를 끄기 때문에**, 없애자 `isBookmark` 오타를 `tsc`가 잡았다(실측) |
| 분할 시 배럴 파일 | 임포트를 안 고치는 대신 「필요한 것만 가져간다」는 목적이 배럴에서 상쇄된다 |

### 외부 관측 — 응답 경계

「응답 타입에 구속력이 없다」는 되물음에서 나왔고, 프로브로 잰 것만 남긴다.

- **타입 어노테이션은 스프레드로 새어든 잉여 필드를 못 잡는다.** 변수·콜백 반환 타입 두 자리 다 통과했다. 스프레드 프로퍼티가 초과 검사 대상이 아니라서 **원리적 한계**다.
- **`zod.parse`가 걷어낸다**(4.4.3) — 스키마에 없는 키를 결과에서 제거한다. 조인 재료가 응답에 실려 나가는 걸 막는 유일한 수단.
- **`axios`는 타입 인자를 반환 타입이 아니라 호출에 붙여야 한다.** `instance.get()`이 `AxiosResponse<any>`를 주므로 반환 타입만 선언하면 검사가 아니라 주장이 된다 — 실제로 `.then(res => res.data)`를 빠뜨린 fetcher가 통과했다. 반증 실행: `.then` 누락 → TS2741, 없는 키 → TS2339.

세 항목의 조건표와 실패 모드는 `rules.md` **R19**(스프레드가 안 잡히는 조건) · **R20**(`parse` 순서와 axios 타입 인자 자리).

---

## `/me` 허브-스포크 분리 (2026-08-21)

「`/me` 한 페이지가 너무 길어진다」에서 출발했는데, 실측하니 **원인이 섹션 수가 아니라 목록에 상한이 없는 것**이었다(`/api/video`·`/api/video/bookmarked` 둘 다 `take` 없음). 페이지를 갈라도 목록 하나의 높이는 안 닫힌다 — 그래서 **구조와 용량을 별도 작업으로 갈랐고**, 이건 구조 쪽이다.

### 기각 다섯 — 축이 세 번 뒤집혔다

| 안 | 기각 이유 |
|---|---|
| `/me`=설정, 목록 셋이 하위 | GNB 「내 프로필」이 편집 폼·탈퇴 버튼으로 착지한다 |
| 목록 셋을 형제 탭 | **개념이 다른 셋을 같은 종류로 그린다.** 저작물(`Video.userId`)과 표식(`Like`·`Bookmark` 조인)은 데이터 모델부터 갈리고, 공개성이 반대고(`/curator/[id]`로 나감 대 나만 봄), 증가 속도가 다르다 — 통증이 표식 쪽에서 먼저 온다 |
| 쿼리 탭(`/me?tab=`) | 파일이 안 갈려 코드 길이가 그대로 남는다 |
| `/me`=내 클립 + `settings/` | 머리를 허브 본문에 두기로 하니 이름·소개를 *보는* 곳과 *고치는* 곳이 갈렸다 |
| `/me/account` 별도 라우트 | 네비에 계정을 넣을지가 애매해지고 GNB 링크·앵커까지 따라 바뀐다. **섹션으로 두니 `gnb.tsx` 변경이 0이 됐다** |

⚠️ **허브안을 기각했다가 되살렸다.** 처음 근거는 「`/me`가 링크만 있는 빈약한 페이지가 된다」 + 「스포크↔스포크에 허브를 거친다」였는데, 앞은 콘텐츠 보강으로 풀리고 **뒤는 애초에 틀린 대립이었다** — 허브와 네비는 배타적이 아니다. 배타로 늘어놓은 선택지가 답을 지웠다.

### 실측으로 해소된 우려 셋

- **`#account` 앵커** — GNB 버튼이 보인다는 건 `authClient.useSession()`(전역 스토어)이 이미 해결됐다는 뜻이라 `/me`가 스피너를 안 거치고 도착한다. 스피너가 먼저 뜨는 건 콜드 진입뿐이고 그 경로는 안 쓰인다. 「점프하지 스크롤은 안 한다」는 것도 정상 — `scroll-behavior`가 저장소에 없다
- **레일과 첫 섹션의 `border-t` 충돌** — 예측했으나 실물엔 없었다. 허브는 머리를 먼저 그리고 스포크 셋엔 테두리가 없다
- **`typedRoutes` 켜면 동적 경로가 터진다** — 넷(`/clip/${id}`·`/curator/${id}`) 전부 통과했다

### 딸려 나온 것

- **`typedRoutes: true`** — 켜기 전엔 `/clips`(없는 경로)가 `tsc` exit 0이었다. 배열로 경로를 모을 땐 `as const`가 필수(TS2322)
- **`SectionLabel` 승격** — 클래스 문자열이 `app/me` 상수와 `app/page.tsx` 인라인으로 갈려 있었다. 주석은 「앱 전체가 하나를 쓴다」고 적혀 있었지만 사실이 아니었다
- **용어를 「북마크」로 통일** — ⚠️ **일괄 치환이 의미를 여섯 곳에서 뒤집었다.** 원문의 「저장한 클립」이 북마크가 아니라 *내가 만든 클립*을 가리키던 자리들이다(승격 안내 2·처방문서 2·탈퇴 다이얼로그 2). 처방문서 두 줄은 수집·보관 대상을 잘못 서술한 게 된다. **같은 낱말이 두 뜻으로 쓰이던 문서에서 일괄 치환은 안전하지 않다**
- **`docs/`를 prettier 대상에서 뺐다** — 한 번 걸려 `done.md` diff가 554줄로 부풀었고 실질은 96줄이었다

---

## 용량 — 목록 커서 페이지네이션 (2026-08-24)

`/me` 허브-스포크에서 갈라져 나온 **용량 쪽**. 커서 규약은 `/api/video/public`에 이미 있었으므로 발명이 아니라 **이식**이었고, 작업을 가른 건 이식 난이도가 아니라 **어디서 자르느냐**였다.

**서사** — 처음 계획은 층으로 잘랐다(라우트 셋 → 훅 셋 → 컴포넌트). 그랬더니 **각 단계가 눈으로 확인되지 않았다** — 라우트를 고쳐도 클라가 아직 `useQuery`라 아무도 `meta`를 안 읽는다. 정확히 그 틈으로 결함이 하나 새어나갔다: `/api/video`가 `nextCursor`를 응답에 안 실었고, `tsc`도 통과했고, "순서가 최신인가"만 봤기 때문에 검증도 통과했다. **③부터 수직 슬라이스(훅 하나 + 그 화면 하나)로 다시 자르니 매 슬라이스가 자기 검증을 갖게 됐다.**

### 설계 결정 넷

| | 결정 | 근거 |
|---|---|---|
| ⓐ | 서버 규약을 `lib/pagination.ts` 하나로 | 줄 수로는 본전이다(24 → 8+12). 값은 **결합**에 있다 — `take: PAGE_SIZE+1`과 `length > PAGE_SIZE`가 한 쌍인데 라우트 안에서 6줄 떨어져 있었다. `cursorArgs`까지 넣어 규약을 **통째로** 소유하게 했고(세 줄짜리 중간안은 소유도 절반·절약도 0이라 기각), `orderBy`는 라우트에 남겼다 — 규약은 모듈, 정책은 라우트 |
| ⓑ | 커서 축은 **매핑 전 원본 행** | `paginate(bookmarks)`는 `Bookmark.id`, `paginate(videos)`는 `Video.id`. 축이 셋으로 갈리는데도 **클라 변경이 0**인 건 `meta.nextCursor`가 이미 불투명 토큰이기 때문이다 — 클라는 저 숫자가 무엇의 id인지 알 필요가 없다 |
| ⓒ | 훅 넷 다 평탄화 | `{clips,error,isLoading,fetchNextPage,hasNextPage,isFetchingNextPage}`. `isFetching`·`refetch`는 어디서도 안 쓰여 함께 걷었다 |
| ⓓ | `useToggleClipPublic`에 `refetchType:"none"` | **근거가 뒤집힌 자리다.** 옛 주석은 「`/me`에 활성인 게 `list`·`bookmarked` 둘뿐이라 싸다」였는데, 그 둘이 무한쿼리가 되면서 **바로 그게 비싼 이유**가 됐다(활성 재조회 = 쌓인 페이지 전부 다시 받기) |

### 기각 셋

| 기각한 것 | 이유 |
|---|---|
| 「더 보기」 공통 컴포넌트 | 호출부 5곳이지만 8줄짜리 표현 블록이라 임계 미만. 복사가 맞다 |
| `patchInfiniteList` 헬퍼 | 필요한 곳이 2군데뿐(`patchClipInLists`·`useToggleClipPublic`)이라 DRY 임계에 못 미친다 |
| queryKey에 `ExploreQuery`를 넣어 캐시 갈아타기 | R17 증상을 **우연히** 가렸을 뿐이다. 서버가 `curatorId`·`title`을 읽지도 않는데 훅이 「북마크에도 필터가 있다」고 선언하게 된다. 정말 키를 갈아야 한다면 답은 가짜 인자가 아니라 키 자체 |

### 검증 — 커서 체인 실측 (`PAGE_SIZE=1`로 축소)

| 입력 | 결과 |
|---|---|
| 커서 없음 → `?cursor=24` → `?cursor=22` | `24` → `22` → 빈 배열 + `null`. **겹침 없이 정확히 종료** |
| 없는 커서(`23`·`999999`) | **http 200 + 빈 배열.** 예외가 아니라서 라우트에 방어를 추가할 필요가 없었다 — 다만 크래시가 아니라 **조용한 조기 종료**다 |
| 쓰레기 입력(`abc`·`-5`·`1.5`·`0`·빈 문자열) | 전부 1페이지 폴백. ⚠️ **옛 코드는 falsy만 걸렀다** — `NaN`·`0`·`""`는 우연히 막혔지만 `-5`·`1.5`는 truthy라 Prisma까지 갔다 |
| 필터 조합(`?title=`·`?curatorId=`+`cursor`) | `where`에만 걸리고 커서와 직교 |

**RQ가 무효화 시 pageParam을 재계산하는가 → 한다**(query-core 5.101.0 소스). 재조회 경로가 `currentPage === 0 ? oldPageParams[0] ?? initialPageParam : getNextPageParam(options, result)`라 **2페이지부터는 갓 받은 응답에서 다시 만든다.** 좋아요 취소로 `Like` 행이 사라져도 죽은 커서가 자동으로 버려진다는 뜻이라, 위 「조용한 조기 종료」 노출이 사실상 닫힌다. (`maxPages`를 안 써서 재조회가 쌓인 페이지를 **전부** 다시 받는다는 것도 같은 소스에서 확인 — ⓓ의 근거다.)

### 도구 한계 — 같은 함정을 두 번 밟았다

**제네릭을 거치면 초과 프로퍼티 검사가 꺼진다.** 그래서 `setQueryData<ClipListCache>` 업데이터에서 `pages:`를 `result:`로 잘못 쓴 게 통과했다 — 낙관적 갱신이 통째로 안 먹는데 `tsc`는 초록불이었다. `ClipListCache` 별칭은 **없는 걸 읽는** 실수(`old.result`)는 잡지만 **없는 걸 쓰는** 실수는 못 잡는다.

⚠️ **이건 Phase B가 이미 적어둔 것이다** — 「제네릭이 초과 프로퍼티 검사를 끄기 때문에, 없애자 `isBookmark` 오타를 `tsc`가 잡았다」. 기록이 있었는데 다시 밟았다. **조건이 세 군데로 흩어져 있던 게 원인이라, 실측표는 `rules.md` R19 조건 ③으로 옮겨 셋을 한 표에 모았다**(2026-08-25).

**어노테이션 유무가 결함을 갈랐다** — `bookmarked`·`liked`는 `NextResponse.json<ApiResponse<PublicClip[]>>`로 못박혀 있어 `meta` 모양이 타입에서 잡혔고, 어노테이션이 없던 `/api/video`에서만 실제로 빠졌다. `plan.md` 「응답 계층」 ①②의 값어치에 대한 실측 근거다.

### 딸려 나온 것

- **R17 신설** — 훅 종류를 바꿀 때 queryKey를 그대로 두면 옛 모양 캐시를 물려받는다. 증상이 「서버가 커서를 무시」와 구별이 안 돼 멀쩡한 코드를 두 번 뜯었다
- **`/api/video`엔 `orderBy`가 아예 없었다** → `id: desc` 신설. `ORDER BY` 없는 목록은 공개 토글(`UPDATE`)만으로도 자리가 흔들릴 수 있어 잠재 버그가 함께 닫혔다
- **`readCursor`가 닫은 구멍** — `Number(null)`도 `Number("")`도 `0`이다. 파라미터 부재를 커서 0으로 읽지 않으려면 null 컷이 `Number()`보다 **먼저**여야 한다
- `clipList.tsx` → `clip-list.tsx` 개명(나머지 컴포넌트와 케이스 통일)
- **새 항목 발견** — 「내 클립 목록 — 개수를 못 견딘다」. 커서는 전송량을 닫았지 **탐색 수단을 주지 않았다** → `plan.md`

---

## 시드 콘텐츠 — 구간을 유튜브 히트맵에서 뽑았다 (2026-08-25)

`plan.md`엔 「여지」로 있었는데, 실은 **다른 작업들의 검증 전제**였다. 공개 클립이 2개뿐이라 커서 페이지네이션을 보려면 `PAGE_SIZE`를 1로 줄여야 했다 — 걸릴 데이터가 없으면 검사는 틀려도 초록불이다(R15). 시드 21개가 들어오자 **꾸밈수 없이 2페이지가 열렸다.**

**서사** — 막힌 건 영상을 고르는 게 아니라 **구간**이었다. 「이 영상의 이 30초」가 이 서비스의 값어치인데, 아무 데나 자르면 *기능은 도는데 왜 쓰는지 모르겠는* 시드가 된다. 사용자가 영상을 확인할 환경이 아니었고 나는 볼 수 없다. **유튜브 히트맵이 그 자리를 대신했다** — 「사람들이 가장 많이 되돌려 본 지점」은 추측이 아니라 시청 데이터다.

### 외부 시스템 실측 — 무엇이 되고 무엇이 안 되나

| 무엇 | 경로 | 결과 |
|---|---|---|
| 실존·제목·채널 | `youtube.com/oembed?url=…&format=json` | 실존 200 / 없는 id 404. **채널명이 같이 온다** — 공식/팬 채널을 여기서 가른다 |
| 임베드 허용 | watch 페이지 `"playableInEmbed"` | 저작권 판단을 **기술적 확인**으로 바꾼다. 재호스팅이 아니라 임베드라, 물어야 할 건 「재배포해도 되나」가 아니라 「임베드를 허용하나」다 |
| 길이·라이브 | `"lengthSeconds"` · `"isLiveContent"` | 라이브 스트림은 `lengthSeconds`가 **7,500만 초**로 나온다(Lofi Girl) — 구간 개념이 없어 제외 |
| **히트맵** | `macroMarkersListEntity` → `markersList.markers` (`MARKER_TYPE_HEATMAP`) | `{startMillis, durationMillis, intensityScoreNormalized}` **100구간**. 30초 창의 합이 최대인 지점을 골랐다 |
| 검색으로 후보 수집 | `youtube.com/results?search_query=` | 본문에서 `"videoId":"…"` 추출. 내 기억 속 id 대신 **현재 실재하는 것**을 쓰게 해준다 |
| 자막 | `api/timedtext` (baseUrl은 watch 페이지에 있다) | **못 쓴다.** 트랙 53개가 보이고 URL도 유효한데 `fmt` 다섯 가지 전부 **200 + 0바이트** |

⚠️ **「없다」고 두 번 틀리게 결론냈다.** 히트맵을 `heatMarkers`·`heatMarkerRenderer`(옛 렌더러 이름)로 찾아 0건을 보고 「막혀 있다」고 단정했다. 실제로는 `intensityScore`가 100번 들어 있었고 키 이름만 달랐다. **존재하지 않는다는 결론은 이름 하나를 못 찾은 것과 구별되지 않는다** — R10 보강.

### 장르가 방법을 가른다

| 장르 | 히트맵 강도(30초 창 평균) |
|---|---|
| 강연·컨퍼런스 | **0.81 ~ 1.00** |
| 영화 예고편 | 0.74 ~ 0.93 (인터스텔라만 0.34) |
| 풍경 다큐 | **0.12 ~ 0.32** |
| 국내 컨퍼런스(FEConf Korea) | **히트맵 자체가 없다** |

**사람들은 풍경 영상을 되감지 않는다** — 틀어놓고 흘려보내므로 「가장 많이 본 지점」이라는 신호가 생기지 않는다. 반대로 강연은 특정 문장을 다시 들으려 되감아 신호가 뾰족하다. 그래서 큐레이터 「다큐hq」의 성격을 **「화면이 좋아서」 → 「긴 다큐에서 건져낸 순간들」**(지식·자연 다큐)로 넓혔다. 방법이 먹히는 장르로 옮긴 것이다.

국내 컨퍼런스는 조회수가 일정 수준을 넘어야 히트맵이 생기는 듯하다 — **넣으려면 구간을 손으로 정해야 한다.**

### 제외 기준 — 저작권이 아니라 수명

임베드는 전부 허용이었으므로 판단은 **채널의 성격**으로 넘어갔다. 뺀 것: 팬 제작 채널(대부, 릭롤 재업로드), 개인이 올린 컨퍼런스 녹화, 책 요약 채널, 미디어 재배포(JoBlo·IGN 판 예고편). **공식 채널의 오래된 영상이 가장 오래 산다** — 시드 카드가 죽으면 포트폴리오에 빈 자리가 남는다. 영화 예고편은 배급사가 홍보하려고 올린 것이라 오히려 안전한 축이고, **스포츠 하이라이트는 권하지 않는다**(지역 차단이 잦고 여기서 200이어도 방문자 위치에서 막힐 수 있다 — 확인할 방법이 없다).

### ⚠️ 여기서 드러난 것 — 프로덕션이 18일째 깨져 있었다

시드를 「로컬 먼저」 넣으려다 `.env`의 `DATABASE_URL`이 **원격 Neon**임을 발견했고, 확인해 보니 프로덕션 API가 500이었다(**같은 날 배포로 해소** — PR #53, `94828ad`). 원인은 `20260807012659_modify_video`의 `ALTER TABLE "Video" RENAME COLUMN "videoId" TO "youtubeId"` — **DB를 공유하니 로컬 마이그레이션이 배포된 코드를 죽였다.** 배포본은 `98f7cb3`(08-06)에 멈춰 있어 없는 컬럼을 읽고 있었다.

- `/api/video/public`·`/api/video/[id]` 500 · `/api/video`는 401(세션이 없어 쿼리 전에 반환) · `/api/video/liked`는 404(그 라우트가 아직 배포에 없음)
- **`/`·`/explore`는 200이라 겉보기엔 멀쩡했다** — 목록은 브라우저에서 API를 부르므로 페이지 껍데기만 렌더된다. 그래서 18일간 안 드러났다
- 교훈은 `rules.md` **R18**로. **DB 분리는 비용 때문에 하지 않기로 확정**했으므로(2026-08-25) 이 제약은 계속 유효하다

### 남은 것

- K-pop 보강은 화면을 보고 고르기로 미뤘다. **구간 둘은 아래 「2차」에서 닫혔다.**
- 되돌리기는 `--undo` — 계정 id가 `seed-` 접두어라 한 줄로 걷히고 클립은 cascade로 따라간다

---

## 시드 2차 — 손으로 정할 구간을 없앴다 (2026-08-25)

`manualSegment` 둘을 손으로 채우는 대신 **영상을 갈아끼웠다.** 「구간은 전부 히트맵에서 뽑았다」가 이 시드의 서사인데 예외 둘이 별표로 남아 있었고, 손으로 채워도 그 별표는 안 없어진다. 교체하면 문장이 예외 없이 참이 된다.

| 뺀 것 | 강도 | 넣은 것 | 강도 |
|---|---|---|---|
| 페루, 8K HDR | 0.123 | **EBS 지식 · 김상욱 양자역학** (`NYZIAo7SLJ4`) | **1.000** |
| 인터스텔라 **예고편** | 0.337 | **인터스텔라 도킹 장면** — Paramount 공식 (`v2H1s9gj5DA`) | **0.824** |

**인터스텔라는 영화가 문제가 아니라 포맷이 문제였다.** 같은 작품의 공식 **명장면 클립**은 0.824다 — 예고편은 훑고 지나가지만 명장면은 **보러 와서** 반복한다. 그래서 작품을 버리지 않고 살렸고, 큐레이터 설명을 「예고편에서」→「영화에서」로 넓혔다(다큐hq 때와 같은 조정).

### 「국내 채널은 히트맵이 없다」는 틀렸다

1차에서 FEConf Korea **하나**를 보고 그렇게 적었는데, EBS·KBS를 재보니 **문턱은 국적이 아니라 조회수**였다.

| 영상 | 채널 | 조회수 | 히트맵 |
|---|---|---|---|
| 김상욱 · 양자역학 | EBS 지식(공식) | 16.4만 | ✅ 1.000 |
| 양자 전쟁 | KBS 다큐(공식) | 31.1만 | ✅ 0.785 |
| 알고e즘 · 양자역학 | EBSCulture(공식) | 85.6만 | ✅ 0.649 |
| 빛의 물리학 2부 | EBSDocumentary(공식) | 44.5만 | ✅ 0.252 |
| 빛의 물리학 4부 | **개인 재업로드** | 6.6만 | ❌ 없음 |
| 다큐프라임 · 화산 | EBSDocumentary(공식) | 2.9만 | ❌ 없음 |

**브래킷: 있음 최저 16.4만 / 없음 최고 6.6만.** K-pop 보강도 이 선이 기준이다.

⚠️ **조회수는 히트맵의 「유무」를 가르지 「강도」를 안 가른다** — 85.6만이 0.649인데 16.4만이 1.000이다. 강도를 가르는 건 **장르·포맷**이라는 1차 결론이 다시 확인됐다. 두 변수를 섞어 보면 안 된다.

> 그리고 「빛의 물리학」 편들은 **EBS 공식이 아니라 개인 재업로드**였다 — 제외 기준에 애초에 걸린다. 채널명을 안 보고 제목만 보면 이걸 놓친다.

### ⚠️ 「멱등이다」가 반쪽만 참이었다 — prune을 붙였다

1차에 「멱등」이라고 적었는데 **추가·갱신만 멱등이고 삭제 경로가 없었다.** 목록에서 뺀 클립이 DB에 남아, 갈아끼우면 21개가 아니라 **23개**가 되고 죽은 구간이 `/explore`에 그대로 걸린다. 실행 전 읽기 전용 프로브로 확인해서 드러났다.

`prune`을 붙여 「**목록이 곧 DB 상태**」로 만들었다. 딸린 판단 둘:

- **가드** — 좋아요·북마크가 붙은 클립은 **지우지 않고 멈춘다.** 프로덕션이라(R18) 사람이 판단할 몫을 스크립트가 조용히 없애면 안 된다. 이번엔 둘 다 반응 0이라 그냥 지워졌다
- **`youtubeId`가 nullable이라 `notIn`만 쓰면 null인 행이 안 걸린다** — `OR`로 null도 잡는다. 안 그러면 조용히 남는 행이 생긴다
- 순서는 **넣고 나서 지운다** — 반대면 갈아끼우는 중간에 큐레이터가 빈 화면이 된다

### 검증

- 1회차 `신규 2 · 갱신 19 · 삭제 2 → 총 21개`, **2회차 `신규 0 · 갱신 21 · 삭제 0`** — 멱등을 실제로 반증 실행했다
- 프로덕션 `GET /api/video/public?limit=30` — 새 클립 둘이 정확한 구간(`999~1029`·`231~261`)으로 서빙되고 **옛 클립 둘은 응답에 없다**
- 히트맵 추출 방법이 지금도 유효한지 먼저 확인했다(R10) — 시드에 든 인셉션을 재서 `88~118 · 0.931`로 **1차 기록을 정확히 재현**했다. 방법과 창 계산이 둘 다 같다는 뜻이다

---

## GNB 세션 깜빡임 — 고친 건 거짓 UI지 시프트가 아니다 (2026-08-25)

로그인 상태인데 로그아웃 UI가 먼저 그려지던 것. `useSession`이 브라우저에서 세션을 가져오는 동안 `isLoggedIn`이 false인데, `isLoading`이 버튼 `disabled`에만 쓰이고 **분기에 안 들어가 있었다.**

### 후보 ②(서버에서 세션을 읽어 내린다)를 안 산 이유

루트 레이아웃이 서버에서 세션을 읽어 초기값으로 내리는 안이 있었다. **기각이 아니라 안 산 것**이고, 근거는 처방이 이미 저장소에 있었다는 것 하나다 — `app/me/layout.tsx`가 `isLoading ? 스피너 : !isLoggedIn ? EmptyState : 본문`으로 같은 문제를 이미 풀어놨다. 후보 ②는 **미확인 둘**(루트에서 `headers()`를 읽으면 모든 페이지가 동적 렌더링이 되는지 · better-auth가 서버 초기 세션을 받는 API를 주는지)을 사야 하는데, ①로 닫히는 문제에 그 값을 치를 이유가 없었다.

⚠️ **다만 ①이 사는 건 「거짓 UI를 안 보여주는 것」 하나뿐이다.** 레이아웃 시프트는 **원리적으로 안 닫힌다** — 로그인 UI 폭이 닉네임 길이에 달려 있는데 세션 확정 전엔 닉네임을 모르고, 로그인/비로그인 UI는 애초에 폭이 다르다. 어떤 자리지킴을 놔도 근사치다. **시프트까지 없애려면 후보 ②뿐**이고, 그게 다시 열릴 트리거는 「깜빡임」이 아니라 「초기 렌더 정확도」다.

### 설계 논의에서 접힌 것 — 스피너냐 스켈레톤이냐는 축이 아니었다

처음에 「스피너는 자리를 안 잡으니 스켈레톤」이라고 갈랐는데 **틀렸다.** 스피너를 고정폭 상자에 넣으면 스피너도 자리를 잡는다 — **시프트는 모양의 속성이 아니라 컨테이너의 속성이다.** 진짜 축은 「로딩 자리가 최종 폭을 잡는가」였고, 위 이유로 그건 클라이언트에선 어차피 못 잡는다. 그래서 모양 선택은 자유도가 되고, 목록의 `GridSkeleton`이 다른 건 규약이 달라서가 아니라 조건이 다르기 때문이다(면적이 크고 · 창이 길고 · **사용자가 직접 요청한 콘텐츠**다. GNB 세션은 셋 다 아니다).

### 딸려 나온 것 — `CustomSpinner`가 도는데 안 도는 것처럼 보였다

`animate-spin`은 정상이었다. **회전 대칭인 트랙만 보이고 비대칭인 호가 안 그려져서** 어느 각도에서나 같은 모양이었던 것. 원인이 셋 겹쳐 있었다:

- `fill="currentFill"`은 **없는 키워드**다 → 무효 → svg의 `fill="none"`을 물려받아 투명. 이걸 이겨야 할 `fill-brand` 클래스는 `brand` 토큰이 globals.css에 없어서(grep 0건) **애초에 생성되지 않았다**
- `d="M93.96739.0409C…"`는 `M 93.96739, 0.0409`로 파싱된다. 원본은 `M93.9676 39.0409` — **시작점이 y≈39에서 y≈0으로 튄다**
- `text-neutral-tertiary`도 없는 토큰이라 트랙은 상속된 글자색으로 그려졌다 → **감싼 쪽의 `text-*`는 처음부터 잘 먹고 있었다.** 색이 아니라 모양이 문제였다

stroke 기반으로 다시 써서 색을 `currentColor` 하나로 모았다 — 쓰는 쪽이 `text-*` 하나로 트랙과 호를 함께 지배한다. `research.md` 잔여 이슈의 「그려지지 않는다」는 이걸로 해소됐고, **스피너가 셋으로 갈라져 있는 것은 그대로 남았다.**

### ⚠️ 도구 관측 — `tsc`가 이미 고쳐진 에러를 계속 보여줬다

작업 중 `scripts/backfill-youtube-id.ts:16` **TS2393 Duplicate function implementation**이 떴는데 **실재하지 않는 에러였다.** `tsconfig.json`의 `"incremental": true`가 만드는 `tsconfig.tsbuildinfo`가 `seed-content.ts`에 `export {};`가 들어가기 **전** 스냅샷이었다. 그 시점엔 두 스크립트가 다 전역이라 `main`이 진짜로 충돌했고, 모듈이 되며 해소됐는데 캐시가 안 따라왔다.

- **단서는 「한 곳에서만 떴다」는 것.** TS2393은 보통 충돌하는 **모든** 선언 자리에 찍히는데 `backfill:16` 하나뿐이었고 상대인 `seed-content.ts:109`는 조용했다
- `tsconfig.tsbuildinfo`를 치우고 재실행하니 exit 0. **코드는 한 줄도 안 고쳤다** — 하마터면 필요 없는 `export {}`를 넣고 「고쳤다」고 할 뻔했다
- `.gitignore`가 `*.tsbuildinfo`를 잡으므로 저장소엔 안 들어간다. **`pnpm check`도 같은 유령을 볼 수 있다** — `tsc`가 설명 안 되는 에러를 내면 `rm tsconfig.tsbuildinfo` 후 재실행이 먼저다

---

## 디자인 시스템 — 언어를 정했다 (2026-08-26)

`plan.md` 1순위였던 항목. **하루 안에 방향이 두 번 뒤집혔고 둘 다 근거가 있었다.**

### 출발점 — 「효용이 확인 안 된다」가 아니라 「걸린 적이 없다」였다

`app/globals.css` 138줄에 hallmark 스탬프가 0개였다. 전부 shadcn 기본 임포트와 토큰이다.
**「디자인이 안 먹은 것」이 아니라 아직 디자인을 안 한 것**이었고, 「게시판 같다」의 원인은
shadcn 기본값이 **대시보드·폼 미학**이라는 것이었다.

### 스킬 3종 비교 — 왜 이 실험을 했나

hallmark로 시스템을 절반 세운 뒤 사용자가 **다른 스킬도 재보고 싶다**고 요청했다.
`anthropics/skills@frontend-design`(819K 설치)과 `pbakaus/impeccable@impeccable`(248K)을
전역 설치해 **같은 화면(`/clip/[id]`)을 셋으로 만들어 눈으로 비교**했다.

**⚠️ 이 비교를 「문서 대 문서」로 하려다 방식을 바꿨다** — 스킬이 실제로 갈리는 건 취향이고,
취향은 `design.md` 두 개를 나란히 읽어서는 판정이 안 된다. **렌더해서 봐야 한다.**

| | frontend-design | hallmark | impeccable |
|---|---|---|---|
| 규모 | **2파일 · 55줄** | 107파일 | **153파일 · 3.5M** |
| 형태 | 에세이 | 카탈로그(macrostructure 21 · 게이트 58) | 명령어 20+ · 스크립트 · 서브에이전트 |
| 다크 | **AI 기본값이라 경고** | atmospheric이 **처방** | **사용 장면에서 유도하라** |

**셋이 같은 축에서 다 다르다는 게 이 실험의 핵심 소득이다.** frontend-design이 지목한
AI 기본값 ②가 *"near-black background with a bright acid-green or vermilion accent"*인데,
**hallmark가 우리에게 준 게 정확히 그것**(`#0d0807` + `#f1472c`)이었다.

⚠️ **hallmark 자신이 frontend-design을 출처로 선언한다** — 경쟁자가 아니라 상류-하류다.
규칙층은 겹치고 갈리는 건 **구조 어휘**다.

### 채택 — 방향은 frontend-design, 어휘는 hallmark, 규칙 하나는 impeccable

사용자 판정: **A(frontend-design)가 제일 적합.** 다만 컴포넌트는 다른 쪽이 나아 보인다고 해서
**골라 이식**했다. 판단 기준을 그때 세웠다 — **인스턴스는 눈으로 고쳐도 되고 규칙은 적어야 한다.**
규칙을 눈대중으로 섞으면 「각자 다르게 예뻐진」 지금 상태를 재생산한다.

- **어휘를 hallmark로 유지한 이유**: 버리면 `hallmark audit`의 준수 검사가 반쯤 죽는다
- **impeccable에서 가져온 것**: **브라우저 표면**(`::selection`·스크롤바·`caret-color`·포커스 링·
  밑줄 offset). 셋 중 impeccable만 갖고 있고, *"모델이 가장 확실히 빼먹는 것"*이라 적혀 있다

### 기각 6건

- ❌ **hallmark의 atmospheric 다크 + 버밀리언** — 한 번 채택해 토큰까지 붙였다가 되돌렸다.
  frontend-design의 기본값 목록에 정확히 걸렸고, 3종 비교에서 라이트가 이겼다
- ❌ **세이지 지면 `#e9ebe6`** — 사용자 지적 *「너무 클로드 사이트 같다」*가 맞았다. 실측하니
  크림 대역(`#F4F1EA`)과 **명도·채도가 사실상 같고 휴만 초록**이었다. 게다가 앵커가 휴 209인데
  중성색이 휴 124라 **`color.md`의 「중성색은 앵커로 기울인다」를 어기고 있었다.**
  휴만 124 → 220으로 옮겨 둘을 한 번에 닫았다(`#e5edef` 쿨 페이퍼)
- ❌ **블루프린트 `#d7e4ea` · 마운트보드 `#c8d4d8`** — 크림에서 더 멀지만 밝은 파랑은 그 나름의
  관용(SaaS·핀테크)이라 다른 기본값으로 갈아타는 것일 수 있다. 마운트보드는 화면이 무거워진다
- ❌ **다크 모드 지금 도입** — 값어치가 발견 패밀리 결정에 매달려 있었고, `dark:` 유틸리티
  24개가 깨어나는 비용이 있다(아래). **선택지는 이미 공짜로 지켜져 있다** — 색이 전부 의미
  토큰을 지나므로 나중에 붙이는 건 블록 하나 추가지 리팩터가 아니다
- ❌ **impeccable의 효과 팔레트 확장**(blur·mask를 특정 효과로 허용) — 장식적 blur 금지 유지
- ❌ **impeccable의 주장하는 카피**(「나머지는 아무도 다시 보지 않습니다」) — 포트폴리오라
  미사여구가 과하면 역효과. 라벨 어조 유지

### ⚠️ 하마터면 다시 열 뻔한 것 — 「박제니까 아카이브」

발견 패밀리를 정할 때 **「박제가 제품 논지니 `/explore`도 아카이브여야 한다」**를 꺼내려다
`product.md:141`에서 막혔다. 거기 이미 적혀 있다 — *「발견 표면에는 이 논리를 밀어 쓰지 않는다 …
박제는 「내 것」의 성질이고 피드는 「남의 것을 만나는 방식」이다. **8월에 이 둘을 섞어 한 번
혼선을 냈다**」*. 같은 실수를 두 번 할 뻔했고 문서가 막았다.

**그리고 애초에 이분법이 틀렸다** — 「표본 마운트」는 *주석의 어휘*고 피드는 *진행 방식*이라
안 부딪힌다. 「발견 표면」이 쇼츠형을 기각한 이유가 **「구간 근거를 놓을 자리가 없어진다」**
였고, `scroll-snap`이 남기는 그 공간이 계측 주석의 자리다.

### 실측 — 코드에서 나온 것 (스킬과 무관하게 나왔을 것들)

- **`--font-heading: var(--font-sans)`는 무효 별칭이었다.** `font-heading`을 쓰는 3곳
  (`wordmark`·`section-label`·`page.tsx`)이 전부 **아무 일도 안 하고 있었다.** 한글이라
  라틴 디스플레이 페이스를 붙일 수 없으므로 처방은 폰트가 아니라 **`@utility display`**
  (웨이트 800 + 자간 −0.03em)
- **`.dark` 블록 33줄이 도달 불가능한 죽은 코드였다.** 클래스를 켜는 곳 0곳,
  `next-themes` 없음. 삭제했다
- ⚠️ **`@custom-variant dark (&:is(.dark *))` 줄은 지우면 안 된다.** 지우면 Tailwind 기본
  dark 변형(`prefers-color-scheme`)이 살아나고 `components/ui/*`에 남은 **`dark:` 24개가
  OS 다크 사용자에게만 켜진다.** shadcn 기본 다크 팔레트 전제로 쓰인 것이라 우리 것이 아니다
- **`text-black`이 다크에서 실제로 안 보이고 있었다**(`clip-viewer.tsx:120` 북마크 채움).
  색 리터럴 18개 중 유일하게 이미 깨져 있던 것
- **`curator-avatar.tsx:34`의 `text-white`는 남겼다** — 배경이 시드에서 계산한
  `hsl(hash 60% 45%)`라 애초에 토큰이 아니다. 토큰으로 바꾸면 **테마를 따라가는 척**하게 된다

### 대비 결함 2건 — 눈으로는 안 잡혔다

- **괘선이 UI 경계 기준 미달** — `#c6cbc0`이 지면 대비 **1.38:1**(기준 3.0). 이 시스템은
  버튼을 채움 없이 테두리로 그리므로 **버튼이 흐려지는 원인**이었다. 처방: 괘선을 둘로 가른다
  — 장식 구분선은 `--border`, **조작 요소 경계는 `--input`**(보조색과 같은 값, 4.56:1)
- **보조색은 지면에 종속이다** — 「지면 대비 4.5:1을 만족하는 가장 밝은 값」으로 푼 것이라
  **지면을 바꾸면 반드시 다시 푼다.** 실측: 지면이 한 단계 어두워질 때마다 보조색도 내려가야
  했다(쿨 페이퍼 `#616c6f` → 마운트보드였다면 `#515c5e`)
- ⚠️ **액센트 채도가 규칙 미달인데 의도된 예외다** — 페트롤은 채도 0.061로 `color.md` 권장
  (0.12–0.22) 아래다. **대담함을 색이 아니라 계측 시그니처에 쓴다**는 결정의 일부.
  화면이 밋밋하면 여기가 첫 손댈 자리다(휴는 두고 채도만)

### 외부 시스템 관측

- ✅ **`postcss.config.js` 삭제는 무해했다.** 워킹트리에서 지워져 있는데도 Tailwind가 컴파일된다
  — **Next 16이 v4를 네이티브로 처리한다.** 걱정거리 하나 지웠다
- ⚠️ **Turbopack 워커가 stale 캐시로 죽는다.** `Failed to write app endpoint /page` →
  `pretendard_*.module.css` → *"node process exited before we could connect to it"*.
  코드 문제가 아니라 `.next` 캐시였고 **지우고 재기동하니 200**. 폰트 CSS 모듈에서 터지므로
  내 변경 탓으로 오독하기 쉽다
- ⚠️ **`pnpm build`를 검증에 쓰면 안 된다** — 스크립트가 `prisma migrate deploy && next build`인데
  `.env`의 DB가 배포본과 같다(R18). 빌드 확인은 dev 서버나 postcss 직접 호출로 한다

### 검증

- 서빙되는 CSS에서 토큰 실측: `--background:#e5edef` · `--primary:#205a63` ·
  `--border`/`--input` 분리 확인 · `--scrim`/`--on-media`가 라이트 기준으로 뒤집힘
- 브라우저 표면 4종(`::selection`·스크롤바·`caret-color`·`text-underline-offset`) 출력 확인
- `tsc --noEmit` 통과 · HTTP 200
- **치환 17곳은 라이트 전환에서 한 줄도 안 고쳤다** — 의미 이름으로 만들어둔 값어치가 실현됐다

## 스킬 설치 — 저장소를 옮겨도 살아남게 (2026-08-26)

`design.md`의 방향층 출처인 `frontend-design`이 **저장소에 기록돼 있지 않았다**(전역 설치).
비어 있던 감사 층과 함께 메웠다.

### skills CLI 실측 — 문서에도 없고 이름에도 안 드러나는 함정 셋

- ⚠️ **기본 설치는 `.claude/skills/*`에 절대경로 심링크를 만든다.**
  `→ /c/Users/localuser/Documents/GitHub/snipcut/.agents/skills/…`.
  **저장소 디렉터리를 옮기면 전부 죽는다.** 처방은 `--copy` — `.claude/skills/`에 실물이 들어간다
- ⚠️ **`experimental_install`은 반쪽 복구다.** lock을 읽어 `.agents/skills/`만 되살리고
  **`.claude/skills/`는 안 만든다**(`--copy`를 붙여도 같았다). 새 클론에서 lock으로 복원하면
  파일은 생기는데 **Claude Code엔 안 보인다.** 실제 복원은 `add … --copy`를 스킬 수만큼 치는 것
- ⚠️ **`skills update`가 `--copy`를 되돌린다.** 갱신했더니 셋 다 절대 심링크로 회귀했다 —
  **갱신이 곧 이동성 파괴다.** update 뒤엔 `add … --copy`를 다시 쳐야 한다

### 갱신은 자동이 아니다 — 예외 하나

훅도 데몬도 없다. `npx skills update`를 손으로 친다. lock의 `computedHash`가 스냅샷이고
`shadcn`(md 16개)·`frontend-design`은 **그 시점에 고정**된다.

✅ **`web-design-guidelines`만 항상 최신이다.** SKILL.md가 12줄짜리 껍데기고 매 리뷰마다
`vercel-labs/web-interface-guidelines/main/command.md`를 WebFetch한다. **파일이 안 변해도 룰은
최신**이라 이 스킬엔 update를 돌릴 이유가 없다. 대가는 **정본이 바깥에 있고 버전이 안 잠긴다**는 것

### 기각 — `vercel-react-best-practices` (70룰, 543K 설치)

SKILL.md와 룰 파일을 읽고 뺐다. **성능 스킬이지 디자인이 아니다.**

- 처음 의심한 **React Compiler 충돌은 거의 없었다** — `rerender-memo.md`가 *「컴파일러가 켜져 있으면
  수동 메모이제이션은 불필요」*라고 직접 적어놨다. 다만 그 주석은 rerender 룰 15개 중 **3개에만** 있고,
  실제로 남는 충돌은 `rerender-memo-with-default-value` 하나다(손으로 쓴 `memo()`를 전제한다)
- ❌ 뺀 진짜 이유는 **건질 게 4개뿐**이라서다 — `bundle-dynamic-imports`(react-player가 홈에 있다) ·
  `rendering-content-visibility`(`/explore` 피드) · `async-parallel`(저장소 전체 `Promise.all` 2곳) ·
  `bundle-barrel-imports`(배럴 index는 0개라 `lucide-react`·`radix-ui` import 모양에만 걸린다).
  `client-swr-dedup`는 SWR 전제인데 여긴 react-query고, `js-*` 14개는 이 규모에서 KISS·YAGNI 위반
- ⚠️ `AGENTS.md`(전체 컴파일본)가 **108KB ≈ 27K 토큰**이다. SKILL.md 마지막 줄이 이걸 가리켜서
  에이전트가 통째로 읽기로 하면 컨텍스트가 한 번에 날아간다
- 잔가지: `metadata.json`은 아직 「40+ rules, January 2026」인데 룰 파일은 실제 **70개**다

### 검증

- 심링크 잔존 `find -type l` **0개** — 셋 다 실물 디렉터리
- lock에 셋 다 등재 — `frontend-design`이 **처음으로 저장소에 기록됐다**
- 전역 `~/.claude/skills/frontend-design` 제거 — 프로젝트와 두 벌이 되어 갈릴 수 있었다
- 설치물에 **실행 파일 0개** — `.sh`·`.js`·`.ts`·`.py` 없음. md + png 2개 + json/yml뿐
  (CLI가 둘 다 Snyk *Med Risk*로 표시하길래 확인했다)
- `.gitignore`는 **손댈 게 없었다** — `/.agents/`와 `/.claude/skills/*`가 이미 덮는다.
  추적되는 변경은 `skills-lock.json` 하나뿐

---

## 팔레트 전환의 잔여 — 예외 하나가 예외가 아니었다 (2026-08-26)

라이트 전환 직후, **`research.md`가 「예외 4곳」이라 부르던 하드코딩 자리**를 하나씩 눌러봤다.
넷 중 하나는 **애초에 예외가 아니었고**, 하나는 값만 갈면 되는 자리였다.

### ✅ 가설이 확정됐다 — `slider.tsx`는 예외가 아니다

`research.md`에 *「`getTrackBackground`는 결과를 `linear-gradient(...)` 문자열로 만들 뿐이라
`var(--primary)`를 그대로 넣으면 예외 자체가 사라질 가능성이 있다 — **미검증**」*이라고
적어둔 게 몇 주 있었다. **넣어보니 됐다.** `react-range`는 색을 파싱하지 않고 문자열에
보간만 한다.

- 트랙 3색이 `--border`/`--primary`/`--muted-foreground`로 갔다. **선택 구간이 신호를 지고
  바깥 트랙은 장식**이라 `--border`로 충분하다(위 괘선 분리 규칙과 같은 판단)
- thumb 그림자 `#AAA`도 `color-mix(in oklch, var(--foreground) 22%, transparent)`로 갔다
- ⚠️ **그전까지 트랙은 `--primary`와 미세하게 다른 빨강을 쓰고 있었다** — `#e60023`(Phase D 당시
  Pinterest 원색)인데 토큰의 실제 sRGB는 `#e6001b`였다. **눈으로는 절대 안 갈린다**
- 시간 라벨에 `tabular-nums`를 얹었다(`design.md` 규칙)

> **미검증 가설을 문서에 남겨둔 게 값을 했다.** 「손볼 때 먼저 시도할 것」이라고 적어둔 그
> 한 줄이 없었으면 예외인 채로 한 번 더 지나갔을 것이다.

### OG 이미지는 값만 갈았다

`app/opengraph-image.tsx`는 Satori가 CSS 변수를 못 읽어 sRGB를 손으로 적는 자리다. 6개 값
전부 갱신. **팔레트를 바꿀 때 함께 고쳐야 하는 건 이제 여기 하나뿐**이다(나머지 둘은
「고치면 안 되는」 예외 — 생성된 정체성 색과 구글 브랜드 규격).

### ⛔ 그리고 새 결함이 나왔다 — mono가 무배선이다

`design.md`에 「mono = 시간·계측 전용」을 규정해놓고, **실을 서체가 없다는 걸 나중에 알았다.**

- `--font-mono: var(--font-mono)` — **자기참조 순환.** `:root`에 실체가 없고 mono 서체를
  로드하는 곳이 저장소에 0곳이다
- ⚠️ **`font-mono`만 죽은 게 아니다** — Tailwind preflight의 `--default-mono-font-family`가 같은
  변수를 지나서 **`code`·`pre`·`kbd`도 지금 monospace가 아니다.** 변수가 *정의는* 돼 있어
  `var(…, ui-monospace…)` 폴백조차 안 걸린다(폴백은 「미정의」에만 작동하고 「무효」엔 안 한다)
- **`--font-heading`과 같은 가족인데 더 나쁘다** — heading은 유효한 no-op이고 mono는 무효다.
  둘 다 **에러 없고 화면 안 깨진다**: 무효 커스텀 프로퍼티는 상속으로 흘러 Pretendard가 그대로 보인다
- **교훈을 `rules.md` R21로 승격했다** — 「토큰·별칭은 「있나」가 아니라 「값이 나오나」로
  판정한다」. 검사 항목도 `design.md`·`plan.md` 1에 넣었다

**검증 방법** — postcss를 직접 호출해 산출 CSS를 grep했다(`.__probe { @apply font-mono }`를
붙여 컴파일). 산출물에 `--font-mono: var(--font-mono)` 하나뿐이라는 게 그대로 보인다.
**dev 서버도 빌드도 이걸 못 알려준다** — 확인 수단을 고르는 게 전부였다.

---

## 세션 갱신 — 진단이 두 번 뒤집혔다 (2026-08-27)

`plan.md` 1순위 「`/clip/[id]` 비로그인 종점」으로 열었는데, **파고드니 항목의 정체가 두 번 바뀌었다.** 결과적으로 UI는 한 줄도 안 건드렸고 고친 건 전부 auth 배선이다.

### 뒤집힘 ① — 「통로가 없다」가 아니라 「통로를 써도 화면이 안 바뀐다」

원 진단은 「좋아요·북마크를 눌러본 그 자리에 로그인 통로가 없어 유입의 끝이 된다」였다. **둘 다 틀렸다.**

- **눌러본 자리가 없다** — 비로그인엔 좋아요가 `<span>`이고 북마크는 아예 안 그려진다. 「눌렀는데 막힌다」가 아니라 **누를 것이 없다**
- **통로는 이미 맥락 안에 있다** — GNB가 루트 레이아웃이라 `/clip/[id]`에도 그려지고, 비로그인이면 **화면 맨 위에 「회원가입 없이 자동 로그인」이 primary로** 선다
- ⛔ **그런데 그걸 눌러도 보던 클립의 좋아요가 안 생긴다.** `isLoggedIn`이 서버 prop인데 `signIn.anonymous()`엔 리다이렉트가 없어 서버가 다시 안 돈다. **유입 경로의 정확히 그 지점에서 끊기고 있었다**

### 뒤집힘 ② — 처방은 소비처가 아니라 auth 경계

「`clip-viewer.tsx`가 세션을 서버 prop으로 받는 유일한 파일이니 `useSession`으로 갈아타자」가 첫 안이었다. **기각됐고 근거는 둘이다.**

- **규약 이탈이 아니다** — `/clip/[id]`는 `viewerId`가 likes·bookmarks 조건부 조인에 필요해 **어차피 서버에서 세션을 읽는다.** `isLoggedIn`은 그 부산물이라 없앨 수 있는 게 아니다
- ⛔ **거울 결함을 못 잡는다** — `logout`도 서버를 다시 안 돌려서, 클립 상세에서 로그아웃하면 **버튼이 그대로 남고 누르면 401**이다. 소비처를 고치면 그 파일만 낫고 다음 화면에서 또 걸린다. 경계에서 고치면 둘이 한 번에 닫힌다

### 외부 시스템 관측

- **better-auth 1.6.25 anonymous 클라 플러그인은 `$sessionSignal`만 쏜다** — 리다이렉트도 리로드도 없다(`dist/plugins/anonymous/client.mjs` 확인). 그래서 클라 스토어를 보는 GNB만 바뀌고 RSC는 그대로였다
- **`router.refresh()`는 `Player`를 리마운트하지 않는다**(실측) — RSC 페이로드만 갈리고 클라 컴포넌트 상태가 살아남는다. **`location.reload()` 대신 refresh를 고른 유일한 근거가 이거였는데 확정됐다.** 리마운트됐으면 선택을 다시 봐야 했다
- ❓ **`generateMetadata`가 같이 도는지는 안 쟀다** — 돌면 `ogThumbnail`의 HEAD fetch가 딸려 온다. 비용 물음이고 로그인/로그아웃당 한 번뿐이라 결론에 안 걸려 넘어갔다. **미측정으로 남긴다**

### 검증 (2026-08-27, 브라우저)

| 시나리오 | 결과 |
|---|---|
| 클립 상세에서 익명 로그인 | 새로고침 없이 좋아요·북마크가 나타난다 |
| 클립 상세에서 로그아웃 | 버튼이 사라진다(401 나던 거울 결함 닫힘) |
| **재생 중 로그아웃** | **영상이 안 끊긴다** — `Player` 리마운트 없음 |
| 구글 로그인 | 홈이 아니라 보던 페이지로 돌아온다 |

### 함정 — `await` 없이 `refresh()`를 불렀다

구현 중에 실제로 밟았다. `signIn.anonymous()`를 기다리지 않고 `refresh()`를 부르면 **쿠키가 심어지기 전에 RSC 재요청이 나가** 서버가 옛 쿠키로 렌더한다. **증상이 고치기 전과 완전히 같아서** 처방 자체를 의심하게 된다. → `rules.md` **R22**로 승격.

곁가지로 `loginWithGoogle`에도 `refresh()`를 붙였다가 걷었다 — 리다이렉트가 있으면 **돌아오는 것 자체가 새 요청**이라 불필요하고, 붙이려고 블록 본문으로 바꾸면 **promise 반환을 잃어** 호출부 `await`가 즉시 끝난다.

### 기각 — 맥락 안에 로그인 통로를 더 놓는다

「좋아요를 누르면 그 자리에서 익명 로그인 → 성공 후 눌렀던 동작을 실행」(의도 재생)까지 검토했으나 **안 산다.** 통로는 GNB에 primary로 이미 있고, 「하나로 충분한가」는 **측정된 적이 없다** — 근거가 「공유 링크 유입은 대부분 비로그인일 것」이라는 추정 한 줄뿐이었다. 다시 열 트리거는 **유입 대비 로그인 전환 실측**이다.

**비로그인 UI는 그래서 안 건드렸다** — 좋아요는 **수치가 공개 정보**라 보여줄 게 있고, 북마크는 **편집처럼 사용자가 특정돼야 성립하는 액션**이라 보여줄 게 없다. 근거가 갈리므로 처리도 갈린다.

---

## 색인 가능성 — `robots`·`sitemap` (2026-08-27)

`plan.md` 1순위. **선결이 0이라 골랐는데, 정작 「피드 전환과 붙여 간다」던 전제가 틀린
것으로 드러났다.** sitemap 코드는 `/explore`가 그리드든 피드든 같다 — 크롤러가 읽는
단위가 `/clip/[id]`로 고정이기 때문이다. 「피드가 sitemap을 필수로 만든다」는 **우선순위
논거**였지 순서 의존이 아니었고, 먼저 쳐도 두 번 안 썼다.

### 뒤집힘 — `/me/*`는 `disallow`가 아니다

`plan.md`의 「딸린 판단 셋」이 ②에서 「`/me/*`·`/api/*`는 `disallow`」라고 적어뒀는데
**절반이 틀렸다.** disallow는 **크롤링**을 막지 **색인**을 막지 않는다.

- GNB가 루트 레이아웃이라 `/me/bookmarked` 링크가 **모든 페이지에** 있다 → 구글이 URL을
  반드시 발견한다
- 막힌 채 발견되면 크롤러가 내용을 못 본 상태로 **URL만 색인**된다 — 검색결과에 「정보를
  제공할 수 없습니다」로 남는다
- ⛔ **disallow와 noindex를 같이 걸면 noindex가 안 읽힌다** — 못 들어가니 지시를 못 본다.
  둘 중 하나만 골라야 한다

**역설이 결정의 핵심이다: 막으면 오히려 색인되고, 들여보내야 색인을 막을 수 있다.**
갈리는 근거는 **「링크되어 있는가」**다 — 링크가 있는 `/me/*`는 noindex, 링크가 없는
`/api/`는 disallow.

### 수단 — `X-Robots-Tag` 헤더 (파일 분리를 기각했다)

처음 처방은 `app/me/layout.tsx`에 `export const metadata = { robots: { index: false } }`
한 줄이었다. **빌드가 깨졌다** — 그 파일이 `"use client"`고, 클라이언트 컴포넌트에선
`metadata` export가 금지된다(Next 16.2.12, 실측).

그래서 레이아웃을 서버/클라로 가르는 안(`me-shell.tsx` 신설)을 냈고 **실제로 구현까지
갔다가 걷어냈다.** 되물음이 왔고, 다시 보니 **분리를 강제한 건 CSR/SSR 규칙이 아니라
`Metadata` API를 쓰기로 한 전제**였다. 전제를 빼니 분리가 사라졌다.

`next.config.ts`의 `headers()`로 `/me/:path*`에 `X-Robots-Tag: noindex`를 붙였다.
구글이 meta 태그와 **동일하게** 취급하는 1급 수단이다. 파일 증가 0.

- ✅ **수단이 `Metadata.robots`(큐레이터 0클립)와 갈리는 건 의도다** — 저건 `count === 0`이라
  **데이터에 매달린 조건부**여서 코드에 있어야 하고, 이건 라우트 전체에 걸리는 **무조건
  정책**이라 라우트 설정이 제자리다. 종류가 다르니 수단이 갈리는 게 맞다
- ✅ `:path*`가 빈 것도 매치해서 `/me`와 하위 넷이 **한 줄로** 덮인다

### 기각 — 「공개 클립 조건」을 상수로 뽑는다

sitemap의 `some: { isPublic: true }`와 큐레이터 페이지의 `count === 0`이 같은 규칙이라
정본을 하나로 뽑자고 제안했다가 **실측으로 접었다.**

`isPublic: true`를 쿼리에 쓰는 곳이 **11군데**다. 그중 2곳만 상수를 쓰면 「이 둘은 뭔가
다른가?」라는 없던 질문이 생긴다. 게다가 「공개 클립 0개인 큐레이터」 개념은 **이미 두
곳에 다른 표현으로** 있다(`cleanup/route.ts`의 `none: { isPublic: true }`, 큐레이터
페이지의 `count === 0`). 저장소가 이미 겪고도 안 뽑았고 문제가 안 났다.

⚠️ `some X`와 `count(X) > 0`은 **정의상 동치**라 표현이 달라도 뜻이 안 갈린다. 실제로
갈릴 수 있는 건 「공개 클립이란 무엇인가」 한 조각뿐인데, 그건 11곳이 이미 공유한다.

### 검증 (2026-08-27, `next build` + `next start`)

| 확인 | 결과 |
|---|---|
| `/robots.txt` | `Disallow: /api/` + `Sitemap:` 절대주소. `/me`는 없다 |
| `/me` · `/me/bookmarked` | 둘 다 `X-Robots-Tag: noindex` |
| `/sitemap.xml` | 29개 = 정적 4 + 클립 21 + 큐레이터 4 |
| 큐레이터 조건 | ✅ **실검증** — 사용자 7명 중 공개 클립 0개인 3명이 빠졌다 |
| 클립 `isPublic` 필터 | ⚠️ **처음엔 R15였다** — 아래 |

⛔ **급소가 공허하게 통과하고 있었다**(R15). DB의 영상 21개가 **전부 공개**라
`where: { isPublic: true }`를 통째로 지워도 결과가 21개로 같았다. 비공개 클립 URL을
구글에 **직접 제출하는** 사고를 막는 그 줄이, 주석에 `⛔`까지 달아놓고 초록불의 근거가
0이었다.

앱에서 클립을 하나 만들어(기본값이 `isPublic: false`) 밟았다 — **영상 22개 중 공개 21개,
걸러낸 것 1개**이고 sitemap은 29를 유지했다. 필터가 실제로 막는다는 게 확인됐다.

### 미룬 것

- **`Video.updatedAt`이 없어 클립 `lastModified`가 반쪽이다** — `createAt`뿐이라 제목·구간을
  고쳐도 안 움직인다. 피드 전환의 `duration` 마이그레이션에 얹으면 공짜라 그때 한다
- **`changeFrequency`·`priority`는 넣지 않았다** — 구글이 무시한다고 공식적으로 밝힌
  필드다. 넣으면 안 읽히는 값이 는다

---

## `rules.md` 「코드 표면」 열 + `docs-check` 검사 3 (2026-08-27)

⚠️ **출처가 확인되지 않은 변경이다.** 작업 트리에서 발견됐고 stash·reflog에 흔적이
없다. 파일 수정 시각(15:34~15:35)은 색인 가능성 작업 중인데 그 세션이 만든 게 아니다.
**따라서 아래는 「누가 왜 했는가」가 아니라 「코드가 무엇을 하고 멀쩡한가」의 기록이다.**
설계 의도는 남은 문서에서 역으로 읽은 것이라 원저자의 근거와 다를 수 있다.

### 무엇

`rules.md` 색인표에 **「코드 표면」 열**이 붙었다. R1~R22 각 행에 그 규칙이 걸리는 경로가
적힌다(`—`는 코드 표면이 없는 판단 규칙, 「린트」는 기계가 이미 지키는 것).

**바뀐 건 열 하나가 아니라 트리거의 성격이다.** 기존 규약은 「해당 영역을 건드릴 때 그
항목을 읽는다」였는데, **「해당 영역인가」를 사람이 판단해야** 성립했다. 경로가 적히면
`grep 'prisma/migrations' docs/rules.md`로 걸리므로 **판단이 grep으로 내려간다.**

그리고 `docs-check.mjs`에 **검사 3**이 붙어 그 열이 낡는 걸 막는다 — 경로가 옮겨지면
칸은 그냥 틀린 값이 되는데, 문서는 그대로라 아무도 모른다.

### R16과 충돌하지 않는 이유

R16은 「내용을 판정하면 오탐으로 죽고, 시점을 강제하면 산다」다. 검사 3은 **둘 다
아니다** — 검사 2(`checkFileRefs`)와 같은 **참조 실재** 계열이다.

검사 2가 `plan.md` 한정인 근거는 「`done`·`rules`는 **과거를 서술하는 게 정상**」이었는데,
이 열은 과거 서술이 아니라 **현재 포인터**다. 그래서 같은 파일 안에서도 **색인표 3열만**
대상이고 규칙 본문은 안 본다 — 넓히면 검사 2가 피한 함정에 그대로 걸린다.

### 구현 세부 — 글롭을 `fs.globSync`로 안 푼 이유

`surfaceExists()`는 첫 `*` 앞 리터럴 접두사로 판정하고, `features/*/hooks/*`처럼 한 단계
`*` 아래에 리터럴이 더 있으면 `readdirSync`로 한 겹만 더 본다.

`fs.globSync`를 안 쓴 근거가 R12다 — experimental이라 **훅이 매 턴 `ExperimentalWarning`을
뱉고, 그러면 사람이 그 출력을 무시하는 법을 배운다.** 그리고 이 열이 막으려는 실패는
「경로가 옮겨졌다」지 「매칭이 0개다」가 아니라, 접두사 판정으로 충분하다.

### 검증 — 반증 실행 (2026-08-27, R15)

받은 상태가 exit 0이었으므로 **초록불의 근거가 0이었다.** 깨뜨려서 빨간불을 먼저 봤다.

| 조작 | 결과 |
|---|---|
| 평문 경로를 깬다 (`hooks/useSession.ts` → `…ZZZ.ts`) | ✅ exit 2, **R13·R22 두 행을 동시에** 짚었다 |
| 글롭 경로를 깬다 (`features/*/hooks/*` → `…hooksZZZ/*`) | ✅ exit 2, R5를 짚었다 |
| 복원 | exit 0, md5 동일 |

표에 적힌 표면 전부가 실재하는지도 따로 확인했다 — `pnpm-lock.yaml`·`design.md`를 포함해
9개 전부 OK다. **글롭 분기가 공허하게 통과한 게 아니라는 것**까지 봤다(`features/*/hooks/*`는
`features/video/hooks/`가 실물로 받친다).

### 딸린 정정 — 검사 번호가 충돌했다

`plan.md`가 「검사 3 = 스키마 파급」으로 **번호를 예약해뒀는데** 구현이 그 번호를 가져갔다.
문서와 코드가 같은 번호로 다른 걸 가리키는 상태였다. **구현된 쪽이 번호를 갖는 게 맞으므로**
계획 셋을 4·5·6으로 밀었다(스키마 파급 → 4, 활성 대상 → 5, 참조 정합 → 6).

---

## 상세에 플레이어 크롬 — `clip-stage`·`clip-timebar`·`volume-slider` (2026-08-28)

구현과 근거는 `c6b5b17`에 있다. 여기 적는 건 **커밋이 담을 수 없는 두 가지** — 결함이
어떤 순서로 나왔는지, 그리고 리뷰 왕복에서 한 번 더 나빠졌던 경위다.

### 결함 셋이 코드 리뷰가 아니라 시나리오 나열에서 나왔다

착수 전에 「사용자가 무엇을 하면 무엇이 일어나는가」를 열 줄 남짓 적었고, 그중 세 줄이
같은 결함을 가리켰다 — **바를 끝까지 끈다 / 키보드로 끝에 닿는다 / 끝 근처를 잡고 손을
안 뗀다.** 셋 다 `currentTime`이 정확히 `endAt`이 되는 순간 `player.tsx`의 루프 폴링이
`startAt`으로 되감고, 드래그 중엔 rAF가 멎어 있어 **바는 끝을 가리킨 채 남는** 결함이다.

`plan.md`는 이 타임바를 「구간을 벗어날 수 없고 **루프와 싸우지 않는다**」로 설계해뒀다.
설계는 맞았고 구현도 구간을 안 벗어났는데, **경계값 하나에서 정확히 그 싸움이 났다.**
코드만 읽어선 안 보인다 — `Math.min(1, Math.max(0, …))`는 어느 줄로 봐도 옳고, 틀린 건
「0과 1 사이」가 아니라 **1을 줄 수 있다는 것**이었다.

⚠️ **처방이 두 개인 이유가 여기 있다.** 끝점을 `EPS`만큼 비우는 건 **놓는 순간**을 막고,
드래그 중 정지는 **손을 안 뗀 동안**을 막는다. 하나로 합쳐지지 않아서 둘 다 남았다.

✅ 드래그 중 정지는 `player.tsx` 루프 조건의 `!el.paused` 가드에 **얹혀서** 동작한다.
새 플래그를 `Player`에 뚫지 않았고 타임바는 루프의 존재를 모른다. 대신 **그 가드가
빠지면 결함이 조용히 되살아난다** — 이 의존은 `plan.md` 증분 ①에 남겼다.

### 부분 적용이 원래보다 나빴다 — `tsc`·`eslint`는 둘 다 초록불이었다

리뷰에서 지적한 여섯 개 중 다섯 개만 반영된 상태가 한 번 나왔다. 그 자체는 왕복이니
정상인데, **그중 하나는 절반만 적용돼서 고치기 전보다 나빠졌다.**

낭독 축을 「원본 절대초」에서 「구간 안 경과초」로 바꾸는 수정이었다. `paint()`는 바뀌어
상대초를 쓰는데 JSX의 `aria-valuemin/max`는 절대초로 남아서, **`valuemin=1200`·
`valuemax=1260`인데 `valuenow=12`** — 범위 밖 값이라 스크린리더가 백분율을 못 만든다.
바꾸기 전엔 축이 하나라서 최소한 일관됐다.

**`tsc --noEmit`·`eslint` 둘 다 exit 0이었다.** 셋 다 유효한 숫자라 타입이 할 말이 없고,
`jsx-a11y`도 값의 **의미론**은 안 본다. R12의 「초록불은 검사한 것 중 문제없음이다」가
그대로 재현된 사례다.

⚠️ **일반화하면 「축을 바꾸는 수정은 원자적이다」** — 값의 단위·기준점을 바꾸는 변경은
그 값을 읽고 쓰는 **모든 지점이 같은 커밋 안에서 바뀌어야** 하고, 절반만 바뀐 중간
상태는 **바꾸기 전보다 나쁘다.** 같은 성질의 것이 한 번 더 나오면 `rules.md`로 올린다
(지금은 R12의 실례 한 건이라 새 항목으로는 이르다).

### 딸린 관측 — `docs-check.mjs`는 손으로 부르면 매달린다

`process.stdin.isTTY`가 아니면 stdin을 끝까지 읽는다. 훅으로 돌 땐 JSON이 들어오고 EOF가
오지만, 셸에서 부르면 EOF가 안 와서 멎는다. **`< /dev/null`을 물려야 한다.**

### 안 한 것

- **hover 어포던스** — 4px 선에 thumb도 hover도 없어 **끌 수 있다는 걸 모른다.** 진행
  표시로는 충분하고 조작 수단으로만 발견이 안 되는 상태라, 결함 수정과 분리했다
- **홈 회귀 확인** — `player.tsx`를 만졌고 홈이 그걸 쓴다. 코드상 홈은 새 prop 셋을 하나도
  안 넘겨 기본값으로 떨어지고 실질 변화는 `volume={1}`이 `ReactPlayer`에 명시로 전달되기
  시작한 것 하나지만, **눈으로 안 봤다.** R4대로 「구현됨」이지 「확인됨」이 아니다

---

## 크롬을 오버레이로 — 배치를 세 번 뒤집었다 (2026-08-28)

구현은 `b1e1b82`, 방향은 `plan.md` 증분 ①b·①c에 있다. 여기 적는 건 **왜 세 번 뒤집혔고
무엇이 그걸 끝냈는지**다 — 커밋은 마지막 상태만 담는다.

### 뒤집힌 순서

① **영상 바닥에 밀착한 4px 바** (착수 상태) → ② **`clip-stage`에 검은 크롬 띠**(영상 밖)
→ ③ **영상 위 오버레이**(지금) → ④ **항상 프레임, 크롬은 프레임 바닥**(다음).

②로 갔다가 ③으로 되돌아온 게 낭비처럼 보이지만 아니다. **②를 검토하면서 「크롬은
영상 밖」이라는 선택지의 비용을 다 계산해뒀고**, 그게 ④에서 그대로 쓰인다. ③은 그
사이에 「프레임 없이 어디까지 되나」를 재는 계측기였다.

### 대비를 못 맞춘 진짜 이유가 색이 아니었다

「무슨 색을 줘도 안 보인다」로 한참 돌았는데 원인이 셋 겹쳐 있었다.

- 🔴 **진행 바가 애초에 렌더된 적이 없다.** `scale-x-0`(Tailwind v4 → `scale` 프로퍼티)와
  `paint()`의 인라인 `transform`이 **별개 프로퍼티라 합성돼서** 폭이 항상 0이었다.
  보고 있던 건 빈 트랙뿐이었다.
- 🔴 **`ReactPlayer`의 className이 크롬 컨테이너 것으로 덮여 있었다**(`inset-0` →
  `inset-x-0 bottom-0`). **영상 자체가 바닥 띠로 눌려 있었다.**
- ⚠️ **측정 바닥이 흔들리고 있었다.** `player.tsx`의 전체 영역 버튼이 `hover:bg-scrim/25`라,
  **바를 만지러 커서를 가져가는 순간 영상 전체가 25% 어두워진다.** 손을 올린 상태와 뗀
  상태의 배경 조건이 서로 달랐다.

**셋 다 「색을 무엇으로 할까」와 무관하다.** 색 후보를 몇 개 더 시도하는 걸로는 절대
안 끝났을 문제이고, 실제로 안 끝나고 있었다.

⚠️ **이건 오늘 두 번째 「초록불인데 화면만 틀림」이다**(앞 절의 aria 축 절반 적용에 이어).
`rules.md`에 「보이는 결과는 타입·린트의 사각지대다 — 눈으로만 닫힌다」로 올릴 근거가
생겼다. 아직 안 올렸다 — **셋째가 나오면 그때가 아니라, 다음에 같은 걸로 시간을 쓰면
그때 올린다.**

### 미룬 것이 답을 만들었다

프레임(영상 위아래 여백)을 「예쁜가, 필요한가」로 판단할 수 없어서 **오버레이만 먼저
세우고 미뤘다.** 그 결과 숫자가 나왔다 — 크롬 높이가 108px 고정이라 데스크톱에선 영상의
**26%**, 375px 모바일에선 **56%**다.

**프레임을 먼저 얹었으면 이 대비를 못 봤다.** 데스크톱이 잘 나오니 「프레임 덕분」으로
읽고 갔을 텐데, 실제로는 **프레임 없이도 데스크톱은 되고 모바일만 안 되는** 것이었다.
그래서 프레임의 성격이 「연출용 여백」이 아니라 **「크롬이 영상을 빼앗지 않게 하는 장치」**로
바뀌었고, 설계 질문도 「얼마나 예쁜 여백인가」에서 「좁은 화면에서 크롬을 얼마나
내보내야 하나」로 바뀌었다.

### 「항상 프레임」의 근거는 내가 낸 것이 아니다

나는 「모바일만 56%니까 `sm:` 경계로 가르자」였고, 그건 반응형으로 때울 수 있는 약한
근거다. 사용자가 **제스처·슬라이드 기하**를 근거로 「항상」을 택했다(쇼츠 분석에 근거).
스냅 슬라이드는 뷰포트 높이인데 소스가 유튜브 가로라 슬라이드를 못 채우므로 **여백은
넣는 게 아니라 이미 있는 것**이고, 브레이크포인트로 가르면 슬라이드 기하를 두 번 짓게
되어 「버려지는 작업이 없다」가 깨진다. **내 제안을 철회했다.**

### 공유 컴포넌트에 손이 두 번 미끄러졌다

상세만 고치려던 변경이 `player.tsx`에 두 번 닿았고 **둘 다 홈까지 갔다** — `rounded-lg` →
`rounded-t-lg`(상세의 모서리 잘림을 고치려다), 그리고 위의 className 덮어쓰기.

그래서 최종 커밋의 **`player.tsx` diff가 0이라는 게 결과적으로 중요하다.** 「크롬은 바깥,
`Player`는 엔진」이 의도가 아니라 **산출물로** 확인됐다. 탐색과 편집을 갈라놓는 건 규율이
아니라 **`Player`에 `if`가 하나도 없다**는 사실이고, 그게 처음 깨질 자리는 ②의 `shouldPlay`다.

---

## 항상 프레임 — 크롬을 영상 밖으로 (2026-08-31)

`b1e1b82`가 크롬을 영상 위로 모았고, 그러자 **크롬이 데스크톱에선 영상의 26%인데 모바일에선
56%**라는 게 드러났다. ①c는 그 하나를 없애는 작업이었다.

### 결정을 가른 것 — 사용자가 스펙을 문서로 써 왔다

대화 중반에 **「이거 좋긴한데 원래 내 의도는 플레이어가 덮어야…」**가 나왔고, 나는 그걸
`object-cover`로 읽어 「모바일에서 폭의 60%가 잘린다」로 답했다. **오해였다** — 사용자가 말한
「덮는다」는 **잘리지 않고 폭에 맞는 상태**였다. 그림으로 되짚고 나서야 갈렸고, 그 뒤 사용자가
`video-player-layout-spec.md`를 써 왔다. **그 문서가 대화보다 빨랐다** — 여섯 턴 오갔을 것을
표 하나로 닫았고, 내가 제안하던 absolute 오버레이보다 나은 기하(`1fr…auto…1fr`)를 들고 왔다.

⚠️ **교훈은 「스펙을 받아라」가 아니라 「의도를 그림으로 먼저 확인하라」다.** 「덮는다」 한
단어에 서로 다른 기하 둘이 들어 있었고, **숫자를 들이대기 전에 그림 한 장이 먼저였어야 했다.**

### 기각 넷

- ❌ **덮기(`object-cover`)** — 세로 프레임을 16:9로 채우려면 영상을 높이에 맞춰 키워야 하고,
  343폭 프레임에 866폭 영상이 들어가 **모바일에서 폭의 60%·데스크톱에서 23%가 잘린다.** 강연
  클립에서 슬라이드가, 자막이 화면 밖으로 나간다. 게다가 바 아래가 사라져 **계측 주석 자리**가
  없어진다 — `design.md`가 오버레이형을 기각한 바로 그 사유다
- ❌ **`aspect-*` 고정**(원래 `plan.md`에 적혀 있던 형태) — 프레임이 **폭**에서 높이를 받으면
  고정 px 크롬의 비율 격차가 안 없어진다. `aspect-[1/1]`은 9%/20%로 **2.2배가 그대로**다
- ❌ **absolute 오버레이**(내가 제안했던 것) — 데스크톱에서 크롬이 영상 바닥 **5px**를 덮었다.
  격자는 그게 구조적으로 불가능하다
- ❌ **오른쪽 세로 볼륨 레일** — 세로 드래그가 ②의 스냅 스와이프와 **같은 축**이다. `touch-none`이
  필요하니 오른쪽 끝에 스와이프가 죽는 띠가 생긴다. 쇼츠 오른쪽 레일이 전부 버튼인 게 이
  이유로 보인다(*가설*). ②에서 다시 묻는다

### 검증 결과 — `min-h-fit`을 헤드리스로 쟀다 (diff 없음)

생성된 CSS를 그대로 옮긴 프로브를 만들어 Chrome `--headless`로 세 크기에서 측정하고 지웠다.

| 뷰포트 | `60dvh` | 실제 프레임 | 위/아래 레터박스 | 크롬 잘림 |
|---|---|---|---|---|
| 796×280 (가로 폰) | 168px | **462px** | 96 / 96 | 없음 |
| 500×717 | 430px | **462px** | 96 / 96 | 없음 |
| 1424×805 | 483px | 483px | 106.5 / 106.5 | 없음 |

**갈리는 지점은 뷰포트 높이 770px다** — 480폭에서 자연 최소가 `96+270+96=462`라 `60dvh`가 그걸
넘으려면 화면이 770px보다 높아야 한다. 그 아래로는 프레임이 462에 고정되고 **페이지가 대신
스크롤된다.** 스펙 규칙 6이 원한 동작인데, **참조 CSS엔 그게 글로만 있고 구현이 없었다** —
`aspect-ratio`로 높이가 정해진 상자에 `overflow:hidden`이면 행 합이 넘칠 때 그냥 잘린다.

⚠️ **프로브의 한계** — Chrome은 창 최소 폭이 500px이라 **375px 폭은 못 쟀다.** 그 경우는 폭이
정하는 쪽이고 세로 폰은 눈으로 확인했다.

### 하루에 다섯 번 — R23이 생겼다

`aria` 축 절반 · `scale-x-0` · `--color-state` 오타 · 임의값 안 공백 · role 없는 div의
`aria-label`. **다섯 다 `tsc`·`eslint` 초록불이었고 화면만 틀렸다.** `f86d129`에 「다음에 같은
걸로 시간을 쓰면 올린다」로 유예해둔 조건이 걸려 `rules.md` R23으로 올렸다.

**`design-check`가 한 방향만 보는 것도 그때 드러났다** — `checkTokenSync`는 design.md에 적힌
토큰이 코드와 같은지만 보고, **코드에만 있는 토큰은 안 본다.** `--stage`를 globals.css에만
넣은 상태에서 초록불이었다.

### 도구 관측 — `*-check.mjs` 둘 다 stdin을 기다린다

`node scripts/docs-check.mjs`·`design-check.mjs`를 터미널 밖에서 부르면 **끝나지 않는다.**
둘 다 `process.stdin.isTTY`가 거짓이면 stdin을 끝까지 읽는데(`docs-check` 286행 · `design-check`
239행), 파이프가 안 닫히면 영원히 기다린다. 훅에서는 git이 stdin을 닫아줘서 **안 드러난다.**
**비대화형에서 부를 땐 `< /dev/null`이 필요하다** — CI에 걸면 같은 자리에서 멈춘다.

### 남은 것

- 요약표가 **다섯 섹션 뒤처져 있다**(세션 갱신 · 색인 가능성 · rules.md 열 · 상세에 크롬 ·
  크롬 오버레이). 표가 이 파일의 유일한 색인이라 비면 1,900줄이 안 읽힌다. **쪼갤 시점은
  아직 아니다** — 붙을 행이 없는 게 아니라 행을 안 쓴 것이다
- 실기 확인 넷(ⓐ 눌어붙는 호버 · ⓑ iOS 볼륨 · ⓒ 터치 타깃 32px · ⓓ 홈 회귀)은 그대로 남았다.
  랜드스케이프에서 비율이 깨지던 ⓔ는 **`min-h-fit`이 없앴다**

---

## 계측 주석 — 막대는 비율만 말하고 규모는 텍스트가 말한다 (2026-09-01)

`/clip/[id]`에 「55분 29초에서 30초」와 비율 막대가 붙었다. **롱폼 정밀 큐레이션**이라는 논지가
문서에만 있고 화면은 아무 말도 안 하던 상태를 닫는 게 목적이었다.

### 검증 — `tsc` 말고 실기로

R19가 **이 필드에서** 초록불 거짓말을 두 번 겪었으므로 컴파일을 완료 신호로 쓰지 않았다.

- VOD 저장 → `duration=6177` · 구간 562초 · **9.10%**
- 라이브 저장 → 상한 적용 후 **`null`**(적용 전엔 281시간이 그대로 들어가 공개까지 됐다)
- 판정 도구는 `scripts/duration-check.ts`(읽기 전용). `endAt > duration`이면 종료 코드 1이고
  `null`은 정상 경로라 실패로 안 센다. ⚠️ **프로덕션 Neon을 읽으므로 `pnpm check`엔 안 넣었다**

### 자리가 세 번 옮겨졌다

「바 아래」(①c 전) → 「하단 레터박스의 타임바 아래」 → **「스테이지 카드 밖, 페이지 지면」**.

마지막 이동의 근거는 **공간이 아니라 선**이다. `plan.md` 「쇼츠에서 가져오지 않는 것」이 이미
**「타임바는 영상 안, 액션은 밖」**을 적어놨고, 계측 주석은 트랜스포트 컨트롤이 아니라 클립을
**서술**하는 것이라 애초에 레터박스 거주자가 아니었다 — **조작은 안, 서술은 밖.**

⚠️ 공간을 근거로 들려다 **숫자를 한 번 틀렸다** — `minmax(96px,1fr)`의 96px를 실제값으로 읽었는데
바닥값이다. 390×844에선 하단 레터박스가 ~143px이라 주석만이면 들어간다. 깨지는 건 짧은
뷰포트(375×667)와 C(큐레이터 노트)가 붙는 순간이다.

**부수 효과 — ②를 ③보다 먼저 친 근거 셋 중 둘이 사라졌다.** ⓐ(자리 다툼)·ⓑ(96px 대칭 계산)이
레터박스를 안 쓰면서 무의미해졌고 ⓒ(상세 단독 검증)만 남았다. 순서는 결과적으로 맞았지만
**근거는 한 다리였다.**

### 기각 넷

- ❌ **막대 폭을 원본 길이에 연동** — 선형(1시간=56칸)은 2분대 예고편이 막대 2칸(300px 기준
  11px)이라 아예 안 그려진다. 제곱근(34배→5.9배)은 그림은 사는데 신호가 조각 크기에서
  **막대 길이로** 옮겨간다 — 발견 표면이 **한 클립이 한 화면에 잠기는 `scroll-snap`**이라
  두 막대를 나란히 볼 일이 없고, 참조 없는 긴 막대는 그냥 선 하나다. 고정 폭은 틀이 늘 같아
  자기 완결적이다
- ❌ **조각에 최소 폭** — 0.90%가 2.7px고 시드의 ⅓이 그 상태지만, 막대가 보조인 이상 안 보이는
  건 결함이 아니라 메시지다. 최소 폭은 그 메시지를 지우면서 비례까지 거짓말시킨다
- ❌ **「긴 원본에서만 켜지는 요소」** — 시드의 길이 분포는 콘텐츠 표본이 아니라 **커버리지
  행렬**이다(「디자인이 버티나」를 보려고 일부러 넓게 깔았다). 짧은 원본은 예외가 아니라
  **범위의 한쪽 끝**이라 조건부로 도망갈 데가 없다
- ❌ **시드에서 짧은 원본을 뺀다** — 검사 장치를 치우는 것이지 문제를 푸는 게 아니다

### 폭과 존재감을 같은 것으로 놓고 있었다

「최소 폭을 줄까」로 논의하는 동안 **축이 하나로 뭉쳐 있었다.** 올려보니 0.9% 조각이 4×4px 점이라
눈이 못 찾았는데, **작음을 느끼려면 먼저 보여야 한다.** 폭(정보)과 높이(존재감)를 분리하니 둘 다
얻었다 — 컨테이너를 트랙보다 높게 잡고 조각만 위아래로 채우면 **비례를 안 깨고 존재감만 오른다.**

⚠️ 그런데 통짜로 높이면 **슬라이더 손잡이로 읽힌다.** 손잡이는 하나고 구간은 시작과 끝이 있으므로
**앞뒤에만 기둥을 세우고 가운데는 트랙 높이로 낮췄다**(영상 편집기의 in/out 어휘). 이 형태는
스스로 적응한다 — 좁으면 기둥 둘이 붙어 눈금 하나가 되고 넓어질수록 괄호로 벌어진다.
**손잡이로 오해될 크기에서만 괄호가 나타난다.**

### 그 밖에 드러난 것 넷

- **`ClipTimebar`를 재사용하지 않았다** — 축이 다르고(구간 안 / 원본 전체) 상태가 다르다(rAF 폴링 /
  없음). 재사용하면 `playerRef`가 딸려 들어와 **「시그니처가 재생 여부에 매달린다」**는 기각 사유를
  도로 들여온다. 그래서 계측 주석은 순수 컴포넌트고 서버 렌더가 된다
- ⚠️ **`--accent`는 앵커 레드가 아니다** — `design.md`는 앵커를 `accent`로 부르는데 CSS의
  `--accent`는 중성 `oklch(0.942 0 0)`이고 앵커는 `--primary`다. **`bg-accent`를 쓰면 회색이 나온다**
- ⚠️ **타입 스케일이 Tailwind에 안 물려 있다** — `--text-xs…2xl`이 `@theme`이 아니라 평범한 `:root`에
  있어 유틸리티로 안 나온다. `text-sm`은 `design.md`의 `1rem`이 아니라 Tailwind 기본 `0.875rem`이다.
  저장소에 `text-md` 사용처가 0곳인 것도 그래서다
- ⚠️ **`design-check`가 주석 안의 클래스명도 잡는다** — 주석에 금지 클래스명을 언급한 것만으로
  위반 1건이 났다. 문구를 바꿔 피했지만 R12(「오탐을 내면 출력을 무시하는 법을 배운다」)에 걸린다

### mono는 아직 안 걸었다

`design.md` 「Outlier — mono. 시간·계측 전용」이 이 요소의 원래 주인인데 **저장소 전체에서
`font-mono` 사용처가 0곳**이다. 「전용 mono 서체를 고르는 건 계측 시그니처가 자리를 잡은 뒤에
판단한다」고 적혀 있었고, 그 자리가 이제 잡혔다.

---

## 피드 뼈대 ⓐ — `shouldPlay`가 필요 없었다 (2026-09-02)

`/clip/[id]`가 스냅 피드가 됐다. 증분의 계약은 **`player.tsx` diff 0**이었고 지켜졌다 — ①b에 이어
두 번째라 「크롬은 바깥, `Player`는 엔진」이 우연이 아니었다.

### 예측이 틀린 방향

`plan.md`는 **`shouldPlay`가 「`Player`에 분기 0」이 처음 깨지는 자리**라고 적어뒀다. 안 깨졌다 —
`player.tsx`의 폴링이 첫 틱에 `el.play()`를 부르므로 **마운트가 곧 재생**이고, `isActive`로 마운트를
가르면 `Player`는 아무것도 몰라도 된다. **신호를 안 내려보낸 게 아니라 마운트 자체가 신호였다.**

⚠️ 사라진 게 아니라 **±1로 옮겨갔다.** 이웃을 미리 마운트하는 순간 「마운트됐는데 재생하진 말
것」이 처음 생긴다.

### 액션줄 자리 — 지면을 기각하고 레터박스로

에이전트 권고는 **스테이지 카드 밖 페이지 지면**이었다(계측 주석과 같은 층). 기각됐다. 저장소가
이미 답을 갖고 있었다 — `8428013`의 **「조작은 안, 서술은 밖」**. 좋아요·북마크·링크 복사는 조작이다.

- ❌ **브레이크포인트로 가르기** — 모바일만 다른 배치를 주자는 안. ①c의 「슬라이드 기하를 두 번
  짓지 않는다」와 같은 선에서 기각. 모바일은 **액션줄 안에서 재배치**한다
- ❌ **「더 많은 클립 둘러보기 →」 유지** — 그 버튼은 일이 두 개였다. **탈출구**(옛 `/clip/[id]`는
  막다른 골목이었다)와 **다음 행동 제안**. 피드가 되면서 둘 다 딴 데로 갔다 — 탈출은 GNB
  「둘러보기」가 상시로 하고, 다음 행동은 **아래로 스크롤하면 나온다**. 슬라이드마다 두면 21번
  반복되어 **피드가 자기 제안과 싸운다**. 「끝」의 안내는 나중에 **마지막에 한 번**

### 레터박스에 들어갈 자격 — ②가 넘긴 판정을 닫았다

②는 「서술이 안(제목·큐레이터)과 밖(계측 주석)으로 갈린 상태」를 모순으로 남겨뒀다. 아니었다.
선이 **조작/서술이 아니라 한 겹 아래**에 있었다:

> **레터박스는 영상의 액자다.** 「이 영상이 무엇인가」(제목·큐레이터)는 안, 「이 클립에 관한
> 사실」(계측 주석·생성일)은 밖.

- ❌ **생성일** — 이 선의 첫 적용이 제거였다. 막다른 골목이던 상세에선 신뢰 신호였지만 **스크롤
  피드에선 어떤 행동으로도 안 이어진다.** ②가 정한 계측 주석 형식(막대=비율·텍스트=규모)도
  흐린다. 최신 여부는 정렬(`id desc`)이 이미 준다

### 「좋아요를 모르게」는 매몰이었다

`actions` 슬롯의 원래 근거는 **prop 폭발 방지**(10→17)였는데, 논의 중 「`ClipStage`가 좋아요를
모르게 한다」로 근거가 슬쩍 바뀌어 있었다. 되짚으니 셋 다 안 섰다 — 액션은 **이미 스테이지 안에
그려지고**(레터박스가 그 결정이었다), 호출부가 하나뿐이라 지킬 재사용이 없고, 테스트도 없다.

**살아남은 경계는 하나다** — 슬롯이 막는 건 좋아요의 *존재*가 아니라 **데이터 배선**이다
(`useToggleLike`·`isLoggedIn`·캐시 키). 들이면 스테이지가 **react-query 없이는 렌더 안 되는
물건**이 된다. 그 경계는 `clip`을 어떤 타입으로 받든 안 깨지므로 `Pick`을 기각하고 `PublicClip`을
통째로 받았다. 크롬을 슬롯으로 빼는 반대안은 더 나쁘다 — **`playerRef`가 위로 올라가** 이미
기각한 4단 드릴링으로 돌아간다.

### 조용히 틀릴 뻔한 것 셋

- **`isIntersecting`으로 활성 슬라이드를 판정하는 것** — threshold와 무관하게 「조금이라도 겹치면」
  참이라 빠져나가는 슬라이드(비율 0.59)도 참이다. 그걸로 판정하면 **위로 스크롤할 때 `activeIdx`가
  뒤로 튄다.** 판정은 `intersectionRatio >= 0.6`이라야 승자가 하나로 유지된다
- **관찰 구독을 `[]`로 거는 것** — 다음 페이지의 `li`가 영영 관찰되지 않아 **앞 슬라이드 소리는
  계속 나는데 화면은 빈 카드**가 된다. 공개 클립이 `PAGE_SIZE`(20) 이하면 **개발 중엔 안 드러난다**
- **조인만 넣고 접기를 빠뜨리는 것** — `/api/video/public`이 `bookmarks`를 조인하고 `isBookmarked`를
  안 만들었다. 이 라우트는 `parse`를 안 걸어서 **아무도 안 잡고**, `...rest`로 **내부 PK가 응답에
  실렸다.** 이어서 `?.`까지 빠뜨려 **비로그인이면 500**이었다 — 바로 위 주석이 「비로그인이면
  undefined이므로 옵셔널 접근이 필수」라고 **이미 적어놨는데도**. 로그인한 채로 개발하면 끝까지
  안 만난다

---

## `/explore` 피드 전환을 안 샀다 — 실물이 판정했다 (2026-09-03)

**결정** — `/`는 도구 워크스페이스, **`/explore`는 그리드(고르는 자리)**, **`/clip/[id]`는
피드(보는 자리)**. 08-25에 「`/explore`를 피드로, 그리드는 내린다」로 정했던 것을 **실물을 보고
뒤집었다.** 방향의 정본은 `product.md` 「형식 재확정」.

### 하지 않기로 한 일이라 커밋이 없다

⚠️ **무너진 옛 기각 사유가 부활한 게 아니다.** 「`isPublic` opt-in이라 피드가 sparse」는 **지금도
틀렸고** `publish-on-share`가 여전히 반박한다. 새 근거는 **역할 분담**이다 — 리스트는 *고르는*
자리, 피드는 *보는* 자리. **결론이 08-25 이전과 같아 보이지만 논거가 다르고**, 그 구분을 안 적으면
다음에 「죽은 사유가 살아났다」로 읽힌다. 이 저장소가 08-25에 정확히 그 종류의 오독을 한 번 했다.

**덤으로 충돌 하나가 열리지 않고 닫혔다** — 「`/explore`의 검색·정렬 필터가 피드 위에서 무엇이
되는가」는 **문서가 다룬 적 없는** 물음이었는데, 둘이 다른 라우트에 살게 되어 **만나지 않는다.**

### 판정 순서가 값을 했다

09-02에 「되돌리기가 싼 쪽」을 골라 **그리드를 걷지 않은 채** 피드를 `/clip/[id]`에 먼저 세웠다.
그래서 09-03에 답할 때 **되돌릴 게 없었다.** 반대 순서였으면 `/explore`를 갈아엎고 되돌리는 값을
치렀다. **결정을 미룬 게 아니라 답할 재료를 싸게 만든 것**이다.

### 브라우저 확인 결과 — 넷 전부 통과 (diff 없음)

| 볼 것 | 결과 |
|---|---|
| 검은 틈이 사라졌나 | ✅ 사라졌다 |
| 이웃의 재생 버튼 오버레이가 깜빡임으로 읽히나 | ✅ **안 읽혔다** — 「±0의 검은 틈을 깜빡임으로 바꿨을 수 있다」가 부정됐다 |
| 빠르게 훑을 때 iframe이 우수수 생겼다 사라지나 | ✅ 없었다 |
| 홈 회귀 | ✅ 안 다쳤다 |

**그래서 기각 둘이 같이 닫혔다.**

- **thrash 방어** — 「`activeIdx` 디바운스냐 마운트 집합을 늦게 줄이냐」를 **실물이 갈라줄 물음**으로
  일부러 남겨뒀는데, 실물이 **「필요 없다」**로 답했다. 되살아날 트리거는 「빠르게 훑을 때 끊긴다」는
  **체감이지 코드 냄새가 아니다**
- **세로 볼륨 레일** — 하단 크롬의 가로 슬라이더가 자연스러웠으므로 바꿀 이유가 없다. 「드래그 축이
  스냅 스와이프와 같아 오른쪽 끝에 스와이프 죽는 띠가 생긴다」는 **가설인 채로 기각 근거만 하고
  물러난다** — 시험할 이유가 없어졌다

### 확인이 결함 하나를 찾아냈다 — 짧은 화면에서 슬라이드가 필름처럼 이어졌다

**기전** — 슬라이드(`li`)는 `h-full`이라 **정확히 한 화면**인데 스테이지는 `min-h-fit` + 레터박스
바닥 `200px` 둘이라 **자기 최소 높이를 고집했다.** `li`에 `overflow`가 없어 **넘친 만큼이 다음
슬라이드 자리에 그대로 그려진다.** 스냅 지점은 여전히 `li` 경계라 **어느 위치에서도 슬라이드가
통째로 안 보인다** — 그게 「필름처럼 이어진다」의 정체다.

**임계는 산수로 나온다**(`200`·`270`·`64`는 코드값, 머리 `~60`·크롬 `~124`는 클래스에서 뽑은 추정):

| 레터박스 바닥 | 넘치기 시작 | 대칭 깨지기 시작 |
|---|---|---|
| `200px` | 뷰포트 **814px** 아래 | — (바닥값이 막는다) |
| 없음(`1fr`) | 뷰포트 **598px** 아래 | 뷰포트 **662px** 아래 |

⚠️ **「극단적으로 짧은 화면」이 아니었다** — 814px 아래엔 **1366×768 노트북**이 들어간다.

**08-31 헤드리스 실측은 왜 안 잡았나** — 그땐 통과가 맞았다. 바닥이 96px, 프레임이 `h-[60dvh]`라
자연 최소가 `96+270+96=462`였고 위 「항상 프레임」의 실측표에서 **크롬 잘림 없음**이었다. 임계를
814px로 밀어올린 건 **그 뒤 ⓐ(09-02)가 `flex-1`로 바꾸고 바닥을 200px로 「임의로 올려둔」 것**이다.
**실측이 낡은 게 아니라 잰 뒤에 값이 바뀌었다.**

**처방이 원리로 돌아갔다** — 바닥값을 버렸다. ①c가 적어둔 근거는 「위아래 여백은 **넣는 게 아니라
이미 있는 것**」인데 **바닥값은 없는 공간을 만들어낸다.** 짧은 화면에서 깨진 게 우연이 아니었다.

- ⚠️ **바닥값이 대칭을 위해 하던 일은 사실상 없었다** — 걷어도 대칭이 깨지는 건 662px 아래, 넘치는
  건 598px 아래라 **64px 띠만 남기고 겹친다.** 대칭이 흔들릴 즈음이면 화면은 이미 망가져 있다
- ⚠️ **`min-h-fit`은 중복이었을 가능성이 크다**(*가설* — 실측 안 했다). flex 아이템의 자동 최소
  크기(`min-height: auto`)가 같은 최소를 내므로, **그것만 걷었으면 아무것도 안 바뀌었을 것**이다.
  일한 건 바닥값 쪽이다
- **폰 가로모드(≈310px)는 이걸로도 모자라** 「📦 보류」로 남겼다 — 스냅을 끄든 크롬을 접든
  **슬라이드 기하를 두 번 짓는 쪽**이라 ①c의 「버려지는 작업이 없다」와 부딪힌다

---

## 🏁 발견 표면 종료 — 확인 둘과 그것이 드러낸 것 (2026-09-03)

**증분 여섯으로 닫혔다** — ①(상세 크롬) · ①b(오버레이) · ①c(항상 프레임) · ②(계측 주석) ·
③ⓐⓑ(스냅 피드 + 이웃 마운트) · ④(mono 배선). **버려진 작업이 0이다** — 병합 근거로 남겼던
「크롬을 한 번만 짓는다」가 결과로 지켜졌고, 상세에 세운 크롬이 그대로 피드의 항목이 됐다.
`player.tsx`는 다섯 증분 동안 **diff 0**이었고 ③ⓑ에서 처음으로 신호 하나(`shouldPlay`)를 받았다.

- ❌ **처음 적었던 병합 근거는 틀렸고, 폐기한 채로 끝났다** — 「`Player.tsx` 한 파일을 함께 만지니
  따로 치면 두 번 만진다」였는데 착수 순서를 「상세에 크롬 먼저」로 잡자 **그 파일은 어차피 두 번
  열렸다.** 실제로는 다섯 증분 동안 안 열렸으니 **근거가 두 번 틀린 셈**이다. 항목을 합쳐 이득을
  본 건 파일이 아니라 **크롬을 한 번만 지은 것**이었다

### 확인 둘 — diff가 없어 커밋이 안 생긴다

**① mono 한글 폴백 — 폭으로 판정했다.** 헤드리스 Chrome으로 **도는 dev 서버의 실제 페이지**를
열어 canvas `measureText`로 쟀다(40px). 생성 CSS 확인까지는 09-03에 했고 남아 있던 건 렌더 결과다:

| 문자열 | 지금 스택 | `--font-sans` | 그 줄 넣기 전 | generic `monospace` |
|---|---|---|---|---|
| `분초시간` | **138.281** | **138.281** | 160 | 160 |
| `0123456789` | **219.922** | 233.203 | **219.922** | 200 |

한글은 Pretendard와 **폭이 같고** 그 줄을 넣기 전엔 generic과 같았다 — 폴백이 실제로 갈렸다.
숫자는 전후가 같고 Pretendard와는 다르다 — 앞쪽 mono가 그대로 문다. **next/font가 `--font-sans`에
끼워넣는 `"pretendard Fallback"`(메트릭 보정용 로컬 폰트)이 한글을 가로채지 않는 것도 같은 등식이
증명한다** — 착수 때 이 폰트의 존재는 몰랐고, 알았으면 위험 요소로 셌을 자리다.

- ⚠️ **공백 글리프는 mono가 문다** — 스택 앞쪽에 U+0020이 있으므로 `55분 29초`의 공백이 Pretendard가
  아니라 고정폭이다. 화면에서 단위 사이가 조금 넓게 벌어진다. **계측 주석에선 어울려서 그대로 뒀다**

**② 홈 볼륨 — 귀가 필요 없었다.** `c6b5b17`이 `volume={1}`을 명시로 넘기기 시작해 「홈 소리가
바뀌지 않았나」가 08-28부터 열려 있었는데, `react-player@3.4`의 `dist/Player.js`가
`playerRef.current.volume = props.volume ?? 1`이다 — **prop이 없을 때도 1을 대입한다.**
전(`undefined` → 1)과 후(1)가 같은 값이라 소리가 바뀔 경로가 아예 없다.

- ⚠️ **이 대입은 R4가 경고하는 그 「의존성 배열 없는 effect」 안에 있다** — 같은 effect가 `playing`은
  `play()`/`pause()` 호출로, `volume`은 단순 대입으로 처리한다. **전자는 사용자의 조작을 덮고 후자는
  덮을 게 없다** — 「`volume`은 prop을 늘려도 안전하다」고 적어둔 근거가 이 차이다

### 그 확인이 결함 하나를 드러냈다 — 띄어쓰기가 반대였다

`convertSliderFormat`의 분 분기만 `55분29초 `를 냈다 — **단위 사이엔 공백이 없고 끝에 하나 있었다.**
그 끝 공백이 계측 주석에서 「에서」 앞으로 흘러 화면은 **「55분29초 에서 30초」**였다. 문서 넷
(`plan.md`·`research.md`·`done.md`·`design.md`)은 처음부터 「55분 29초」로 적고 있었으므로 **문서가
맞고 코드가 틀린 쪽**이라, 고칠 방향을 물을 게 없었다.

- **mono가 만든 결함이 아니라 mono가 보이게 한 결함이다** — 끝 공백은 원래 안 보인다. 계측 주석이
  두 조각을 「에서」로 잇는 **문장**이 되면서 비로소 자리가 생겼다. ②를 칠 때 이미 있었고 못 봤다
- **테스트가 없던 함수였다** — `test/time.test.ts`는 `convertIndicatorFormat`만 잠그고 있었고, 그
  파일이 존재하는 이유가 **정확히 같은 계열의 결함**이다(`0:33`과 `02:35`가 한 화면에 섞였다).
  형식을 내는 함수가 둘인데 **하나만 잠겨 있었다** — 그 비대칭이 이번 결함의 서식지다
- **발화 시험**(R15) — 옛 판으로 되돌리니 4건이 빨간불이고 그중 하나가 화면 문자열을 그대로
  재현했다(`expected '55분29초 에서 30초' to be '55분 29초에서 30초'`). 되돌린 뒤 34/34 초록불
- ⏸ **zero-pad는 같이 안 고쳤다** — `55분 05초`처럼 초를 채우는데 1분 미만 분기만 `0초`가 예외라
  **분기끼리 규칙이 다르다.** 띄어쓰기와 **다른 축**이라 분리했다 → 「📦 보류」의 자잘

---

## 시간이 보이게 됐다 — 나흘 전 규칙을 뒤집었다 (2026-09-07)

상세에 재생 시간 라벨(`e8f1df5`)과 탐색 중에만 뜨는 시간 배지(`c7a1d3c`)가 섰다. 배선·근거는
커밋 셋에 있다. 여기 남기는 건 **커밋 하나에 안 들어가는 것 하나** — `design.md`의 mono 규칙이
**나흘 만에 무효가 된 경위**다.

**09-03이 던진 물음이 절반이었다.** 그날 확정한 건 「`font-mono`를 혼합 문자열에 통째로 걸어도
**한글이 Pretendard로 남는가**」였고, 답은 예였다(폭 실측 138.281px로 `--font-sans`와 동일).
규칙은 그 답 위에 섰다. **묻지 않은 절반은 「그래서 숫자는 무엇이 되는가」**였다 — 스택 앞쪽
mono가 물어 **Courier**다. 같은 줄에 Pretendard와 Courier가 같이 서고, 그건 어느 결정도 고른
적이 없는 조합이다.

- **측정이 뒤집힌 게 아니라 목표가 뒤집혔다** — 09-03의 숫자는 지금도 전부 맞다. 틀린 건
  **「한글이 안 깨지면 됐다」는 합격 기준**이었다. 원하던 건 고정폭 **가족**이 아니라 고정폭
  **숫자**였고, 그건 `tabular-nums`의 일이다
- 🔴 **그래서 규칙이 「호출부는 서체를 모른다」에서 「화면엔 `font-mono`를 안 건다」로 뒤집혔다.**
  현재 값은 `design.md`. ⚠️ **빼기만 하면 프로포셔널로 돌아가 `text-sm`에서 초마다 4.41px씩
  밀린다** — 빼는 것과 `tabular-nums`를 얹는 것은 한 동작이다
- ✅ **잔여 1곳이 같은 날 닫혔다** — `features/video/components/slider.tsx`의 손잡이 라벨이 6파일
  이관에서 빠져 있었다(`convertSliderFormat`이 `55분 29초`를 내므로 **같은 결함**). ⚠️ **검사가
  아니라 문서 정산이 찾아냈다** — `design-check`의 금지 클래스에 `font-mono`가 없어 기계는 못
  본다(넣으면 `code`·`pre`와 부딪힌다). **이관의 완료 판정을 사람이 해야 하는 종류**다

> **문서가 넷 다 같이 낡았다** — `design.md`(규칙)·`research.md`(스택 서술)·`rules.md` R21(경위)이
> 한 결정에 걸려 있었다. **09-03에 「이제 실행 가능하다」고 적은 문장이 09-07에 「이제 안 쓴다」가
> 됐다.** 나흘이면 낡음 주석을 붙일 새도 없다 — 그래서 규칙을 세울 땐 **무엇을 물었는지**를 같이
> 적어야 한다. 다음 사람이 물음의 범위를 보고 답의 범위를 안다.

---

## 🏁 GNB·탐색 IA + `/me` 구조 — 계획서를 두 곳에서 안 따랐다 (2026-09-04 · 검증 09-07)

레일 넷이 내려가고 진입로가 GNB 아바타 드롭다운이 됐다(`fb91fc6`). 결정 ①~⑥의 유도·기각은
전부 커밋 본문과 `plan.md`가 담았다. 여기 남기는 건 **커밋이 구조적으로 못 담는 넷**이다.

### 계획서 트리와 실물이 갈린 두 곳 — 둘 다 실물이 맞았다

| 계획서 | 실물 | 왜 |
|---|---|---|
| `page.tsx`에서 스포크 카드 셋 제거 | **되살렸다** | 드롭다운은 어디서든 **한 걸음**, 허브는 훑다가 들어가는 **두 걸음**이라 목적이 다르다. `/me/*` 2단 URL이 참이 되는 것도 이 통로 덕이다 |
| `page.tsx` h1「프로필 설정」 | **「내 프로필」** | 이 페이지는 설정만이 아니라 **스포크로 내려가는 자리**다. 제목이 「설정」이면 아래 카드 셋과 말이 안 맞는다 |

⚠️ **첫 줄은 한 번 걷어냈다가 되살린 것**이고, `done.md`가 이미 **「허브와 네비는 배타적이 아니다.
배타로 늘어놓은 선택지가 답을 지웠다」**고 적어둔 자리를 그대로 다시 밟았다. **같은 문서의 같은
교훈을 두 번 밟았다는 것**이 이 항목에서 제일 값나가는 기록이다 — 규칙이 있어도 **선택지를 배타로
늘어놓는 순간** 그 규칙이 안 보인다.

### 라벨은 화면이 정본이다 (2026-09-07)

드롭다운 항목이 「프로필 설정」이었는데 그 페이지 h1은 「내 프로필」이었다. **항목을 화면 이름으로
맞췄다**(`gnb.tsx`).

- **가른 축은 「항목이 화면의 전체를 가리키나 일부를 가리키나」다.** 「계정」은 `/me#account`로
  **일부**를 가리키므로 다른 이름이 맞다. 「프로필 설정」은 `/me` **전체**로 가면서 이름은
  일부를 말했고, 그 비대칭이 결함이었다 — 메뉴에선 둘이 형제인데 화면에선 계정이 프로필 안에 있다.
  ⚠️ **이 규칙은 이름만 정하고 「그 항목이 있어야 하나」는 안 물었다** — 그 물음이 곧바로 왔고
  항목 하나가 떨어졌다(아래)
- ⛔ **반대 방향(h1을 「프로필 설정」으로)은 기각** — `app/privacy/page.tsx`·`app/terms/page.tsx`가
  **「내 프로필의 계정 항목에서」**라고 쓴다. **법적 고지가 화면 이름을 참조하므로 화면 이름이
  정본**이고, 그쪽을 바꾸면 개정이 딸린다

### 그 라벨 규칙이 항목 하나를 떨궜다 — 「계정」 (2026-09-07)

**이름 규칙은 「그 항목이 있어야 할 이유」가 아니다.** 위 결정을 적고 나서 「그럼 **왜 「내 프로필」과
「계정」이 둘 다 있나**」라는 물음이 왔고, 세워둔 자격 기준에 걸어보니 **한쪽은 자격이 없었다.**

| | (a) 반복해 가나 | (b) 대체 경로가 비싼가 | 판정 |
|---|---|---|---|
| 구글 사용자의 「계정」 | ✗ 이메일 표시는 볼 일이 없고 탈퇴는 1회성 | ✗ 「내 프로필」 + 스크롤 | **뺀다** |
| 익명의 「계정」 | ✗ 승격은 1회 | ✗ 같다 | **남긴다 — 근거가 다르다** |

- **익명 쪽은 (a)(b) 밖의 세 번째 근거로 산다** — 승격은 *사용자가 찾는 것*이 아니라 **우리가 권하고
  싶은 것**이라 **발견성 자체가 목적**이다(2026-08-28 「승격 거리를 줄인다」). ⚠️ **(a)(b)만으로는
  못 남긴다** — 기준을 통과해서가 아니라 **기준 밖의 근거를 따로 댄 것**임을 적어둔다
- **그 근거를 받으면 라벨이 틀렸다** — 「계정」은 승격을 말하지 않는다. **「구글 계정 연결」**로 갔다.
  🔴 **덤으로 포함 관계 혼동이 풀렸다** — 「내 프로필」과 「계정」은 **둘 다 장소 이름**이라 메뉴에선
  형제로 보이는데 화면에선 계정이 프로필 **안**에 있었다. 한쪽이 **행위 이름**이 되면 그 충돌이 없다
- 🔴 **설계 변경이 아니라 어긋남을 닫은 것이다** — `app/me/page.tsx`의 `#account` 주석이 이미
  **「GNB의 익명 전용 「계정」 링크가 착지할 자리」**라고 적고 있었다. **의도는 처음부터 익명
  전용이었고 구현이 조건을 빠뜨렸다.** 주석이 코드보다 옳았던 자리이고, **`session.isAnonymous`
  분기 하나가 바로 아래(「나가기」/「로그아웃」)에 이미 있었는데 이 항목만 그 밖에 있었다**

**검증**(2026-09-07, 익명 계정을 만들어 확인하고 「나가기」로 지웠다 — DB 잔여 0건)

- ✅ 익명 메뉴 여섯: 내 클립 · 좋아한 클립 · 북마크 · 내 프로필 · **구글 계정 연결**(`/me#account`) · 나가기
- ✅ **라벨과 도착지가 같은 말을 한다** — 착지한 섹션 제목이 그대로 「구글 계정 연결」이고 버튼이
  「Google 계정으로 계속하기」다. 이름을 행위로 바꾼 이유가 화면에서 확인된다
- ✅ **7자가 하한 폭 안에 들어간다** — 「구글 계정 연결」 120px < 메뉴 128px, 줄바꿈 없음
- ⚠️ **구글 사용자 쪽은 확인할 수 없다** — 구글 로그인을 대신 할 수 없으므로 「항목이 사라졌는지」는
  **미검증**이다. 조건식 하나라 위험은 낮지만 초록불로 읽지 않는다(R12)

### 검증 여섯 — 익명 계정을 만들어 재고 「나가기」로 지웠다 (2026-09-07)

`fb91fc6`이 「로그인이 필요한 전부」를 미검증으로 남겼다. `.env`가 배포본이라 익명 계정이 프로덕션에
남기 때문이다(R18). **검증 대상의 마지막 항목이 「나가기」(=계정 삭제)라, 확인을 순서대로 하면
마지막 확인이 곧 정리가 된다** — 잔여물 0으로 R18을 안 건드린다.

| 확인 | 결과 |
|---|---|
| 드롭다운 폭 | ✅ **128px**(`min-w-32` 하한). 트리거는 204px — **닉네임이 폭을 안 정한다**(`c67841e`가 실제로 먹었다) |
| `align="end"` | ✅ 메뉴 우변 1234px < 뷰포트 1280px. 충돌 회피에 안 기댄다 |
| 「나가기」 다이얼로그 | ✅ 뜬다(Enter·마우스 둘 다) — **메뉴 바깥 배치가 실물로 확인됐다** |
| `DropdownMenuItem`의 Enter | ✅ `onSelect`가 키보드로 발동. 안에 `Button`을 안 넣은 게 맞았다 |
| 승격 링크 `/me#account` | ✅ 착지(`scrollY` 1213). ⚠️ **1회 미착지 관측**(HMR 직후, 재현 안 됨) — *가설*로 남긴다 |
| **나가기 = 계정 삭제** | ✅ 삭제 → 비로그인 복귀 → `router.replace("/")`. **DB 실측으로 잔여 0건 확인** |

✅ **`plan.md`의 ⚠️Radix 가설이 닫혔다** — 「`DropdownMenuItem`이 `AlertDialogTrigger`를 겸하면
메뉴가 닫히며 다이얼로그가 같이 언마운트된다」는 우회가 **실물로 확인**됐다. 다이얼로그를 메뉴
**바깥**에 두고 `onSelect`에서 `open` state를 세우는 형태다. **함정을 밟지 않아 `rules.md`엔 안
올린다** — 우회가 처음부터 서 있었으므로 재발 방지가 아니라 설계 기록이다.

### 관측 환경이 세 번 거짓말을 했다 (R24)

같은 브라우저 실측에서 **R24를 세 형태로 다시 밟았다.** 판정법은 R24가 이미 갖고 있다.

- **rAF 0프레임** — `document.hidden`은 `false`인데 400ms 안에 한 프레임도 안 돈다. 드롭다운
  `enter` 애니메이션이 `playState: "running"`인 채 **출발선(scale 0.95)에 얼어** `getBoundingClientRect()`가
  121.6px를 냈다. **레이아웃 폭은 `offsetWidth` 128px** — 위 표의 값은 이쪽이다
- **레이아웃 정지** — `innerHeight === 0`이 되어 클릭이 `(0, 0)`으로 나가고 「프레임에 귀속 안 됨」으로 죽었다
- 🆕 **닫힘 애니메이션이 얼어 DOM이 남는다** — `data-state="closed"`인데 `[role="menu"]`·
  `[role="alertdialog"]`가 그대로 있다. **「메뉴가 안 닫힌다」로 읽혀 한 번 오진했고**, 스크린샷으로
  프레임을 강제하니 사라졌다. R24 표에 네 번째 행으로 올렸다

🔴 **기전이 다른 것 하나가 더 있었다** — `computer` 도구에 `key: "Return"`을 주면 **`key`·`code`가 빈
문자열인 `keydown`**이 간다(리스너를 걸어 확인). Radix는 `event.key === "Enter"`를 보므로 아무 일도
안 일어나고, 증상은 「Enter가 안 먹는다」와 **완전히 같다**. `"Enter"`로 주면 정상이다.

- ⛔ **R25로 세웠다가 같은 날 R24로 접었다** — 「멈춤」이 아니라 「빈 입력」이라 기전이 다르지만,
  **증상과 판정 순서가 같다**(코드를 의심하기 전에 환경이 무엇을 건네줬는지 본다). **규칙을 하나 더
  세우면 그 순서가 둘로 갈린다**는 게 접은 이유고, 「같은 실수를 두 번 할 뻔했을 때 쓴다」는
  `rules.md`의 문턱에 1회 관측이 미달인 것도 같이 봤다

---

## 🏁 모바일 GNB — 시트로 접었다 (2026-09-07~08)

375px에서 `nav.scrollWidth`가 **553px**이던 것을 **375px**로 닫았다. 배선·기각의 대부분은
커밋 일곱이 담았다. 여기 남기는 건 **커밋이 구조적으로 못 담는 넷**이다.

### 「무엇을 접나」가 아니라 「무엇을 남기나」였다

착수 전 계획서의 첫 물음은 「좌측 항목 중 무엇을 접나」였는데, 09-04 실측이 그걸 뒤집었다 —
좌측을 최소(`Wordmark`·둘러보기)까지 줄여도 178px가 남았고 **지배 변수가 비로그인 우측
CTA 둘로 옮겨가 있었다.** 그래서 「항목 선별」이 아니라 **「우측을 통째로 접는다」**가 됐고,
그 순간 좌측 「둘러보기」도 같이 내려가는 게 자연스러워졌다.

- ⛔ **`Wordmark` 축소는 끝내 안 샀다** — 브랜드 표현이라 `design.md`의 것이고, 시트가 우측을
  걷자 **필요조차 없어졌다.** 09-04에 「비로그인 모바일을 닫는 유일한 수」로 다시 열어뒀던
  안이 **다른 결정 때문에 소멸한 사례**다

### 전환 폭 — 640은 여유가 0px이었다

`sm`(640)을 「후보」로 적어뒀는데 실제 내용으로 재보니 **좌측 236 + 우측 372 + 패딩 32 = 640**,
정확히 딱이다. 폰트 로딩·OS 폰트·확대 몇 %에 바로 가로 스크롤이 생기는 폭이라 `md`(768)로
올렸다. 값은 `research.md` 「GNB 가로 예산」.

- 🔴 **지배 변수는 닉네임이 아니라 비로그인이었다** — 20자(`MAX`) 닉네임으로 저장해 재보니
  아바타 트리거가 **351px**로, 로그아웃 우측(**372px**)보다 **작다.** 「긴 닉네임이 폭을
  정한다」는 09-04의 서술이 **로그인 상태 안에서만 참**이었고, 두 상태를 겹쳐 보면 상한을
  만드는 건 CTA 둘이다
- ⚠️ **09-04의 「우측 301px」은 버튼 폭을 더한 값**이었다. 컨테이너를 재니 372px다. **부분의
  합으로 전체를 추정한 자리가 71px 틀렸다**

### 도중에 튀어나온 것 — `cn` 이관

`sheet`를 설치하다 CLI가 import를 우리 별칭으로 안 바꾸고 **`cn`이라는 npm 패키지를 실제로
설치**했다. 그 패키지가 실존해서 **`tsc`가 통과했고**, 저장소에 `cn` 구현이 둘인데 아무도 안
알려주는 상태가 됐다. 파고드니 **shadcn이 `cn`을 `lib/utils.ts`에서 걷어 자기네 패키지로
옮긴 것**이었다(레지스트리 소스가 전부 `from "cn"`을 낸다). 15/15 동치를 확인하고 이관했다.

- ⛔ **부품 9개 전면 갱신은 안 샀다** — `--diff`로 떠보니 **갱신이 아니라 되감기**다.
  `dropdown-menu`는 사흘 전에 뺀 `w-(--trigger-width)`가 부활하고 `dark:`가 하나 는다
  (`design.md`는 `dark:` 0개가 규약). **파일별 수동 병합이라 예산이 딴판**이다 → 「자잘」
- ⚠️ **`pnpm`이 `minimumReleaseAgeExclude`에 `cn@0.2.6`을 자동으로 넣었다** — 릴리스 대기
  정책에 난 구멍이다. 패키지가 익으면 지울 줄이고, 그때까지는 **정확 버전 고정**(`-E`)으로 산다

### 검증 — 익명 계정을 네 번 만들고 네 번 지웠다

`.env`가 배포본이라 로그인 상태를 재려면 프로덕션에 계정이 남는다(R18). **검증 대상의 끝이
「나가기」(=계정 삭제)라 확인을 순서대로 하면 마지막 확인이 곧 정리**가 된다 — 매 라운드
DB로 잔여 0을 확인했다.

| 라운드 | 무엇을 봤나 |
|---|---|
| 1 | 익명 메뉴 구성·행 44px·Footer 바닥 고정·「계정」 착지 |
| 2 | 배치 변경(아바타 링크 + 로그아웃 아이콘) 후 재확인 |
| 3 | `onCloseAutoFocus` 고친 뒤 해시 착지가 **유지**되는지 |
| 4 | **20자 닉네임** 트리거 폭 |

- 🚧 **구글 상태는 대신 로그인할 수 없어 사용자가 직접 검증했다** — `SheetFooter`(로그아웃)가
  뜨는 유일한 상태다
- 🚧 **키보드로 열기는 판정 불가다** — 트리거에 포커스를 주고 Enter를 보내면 키는 도착하는데
  (`keys: ["Enter"]`) 열리지 않는다. **맨 `<button>`을 만들어 대조하니 클릭이 0회** — 이
  도구의 합성 키가 **버튼의 암묵적 활성화 클릭을 안 만든다.** 드롭다운 항목에서 Enter가
  먹었던 건 Radix가 **자체 keydown 핸들러**로 처리하기 때문이라 갈린다
- 🚧 **포커스 복귀도 판정 불가다** — 닫은 뒤 트리거로 안 돌아오는데, **exit 애니메이션이 얼어
  시트 노드가 DOM에 남아**(R24) 닫힘 수명주기가 안 끝난다. 링크 이동 경로에서는 복귀를
  실제로 관측했다

### 관측 환경이 세 번 거짓말을 했다

R24가 이 항목에서만 세 형태로 나왔다 — rAF 정지·레이아웃 정지(`innerHeight === 0`으로 클릭이
`(0,0)`으로 나감)·exit 애니메이션이 얼어 「메뉴가 안 닫힌다」로 보인 것. **네 번째로 합성 키가
암묵적 클릭을 안 만드는 것**이 붙었다.

- 🔴 **그리고 R24가 아닌 것이 하나 있었다 → R25.** 시트·드롭다운이 닫히며 포커스를 트리거로
  되돌리는데 **그 트리거가 페이지 맨 위**라, `focus()`가 대상을 화면에 넣으려 스크롤하면서
  `/me#account`의 **해시 착지를 취소**했다. 09-07에 「1회 관측, 재현 불가」로 닫을 뻔한 것이
  이것이고, **원인이 `autoFocus`와 겹쳐 있어 하나를 지웠을 때 증상이 그대로라 오진할 뻔했다**
- ⚠️ **측정 맥락을 잘못 잡아 초록불이 한 번 나왔다** — 맨 `<a>`에 `h-11 w-full`이 먹는지
  보려고 `SheetContent`(flex 컨테이너)에 직접 붙여 쟀더니 **flex 아이템으로 블록화돼 44px이
  나왔다.** 실제 자리는 `<ul> > <li>` 안이라 `display: inline`, **19px**이다
