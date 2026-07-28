# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> **불변 제약**(모든 후속 작업에 유효): `Player.tsx` 순수 UI 유지(store 미참조, props만) · cascade(`onDelete: Cascade`) 유지 · 하드코딩 hex 금지(디자인 시스템 계층). 현재 값·근거는 `research.md`.

---

## 🎯 지금 할 일 — 한눈에

> **활성 = Phase G / G-5.** A·J·P와 G-1b·G-2·G-3·G-1a·G-4 완료 → `done.md`. 나머지는 대기·보류.
> (이 표가 유일한 진입점 — 상세는 아래 해당 섹션)

| 상태 | 항목 | 남은 내용 |
|------|------|-----------|
| ▶️ **활성** | **G-5** bio 편집 경로 | 클라 `inferAdditionalFields` + `/settings` bio 폼 + `required:false` 누락 |
| 🧹 정리 | **G-3 잔재** | 미사용 데이터 경로 4개 · 프로필 목록 「더보기」 부재 |
| 🧹 정리 | **dead code** | `time.ts` 미사용 export 2건 · 미사용 의존성 3건 |
| 🔒 검증 | **cron 인증** | 헤더 없이 401 확인 + `CRON_SECRET` Vercel 반영 확인 |
| 🐛 소규모 | 플레이리스트 URL 썸네일 깨짐 · 루트 `og:image` 없음 · `convertIndicatorFormat` 자릿수 | 각각 별건 분리 |
| ❓ 미결정 | **좋아요 도입** | 여부 + TTL 제약(익명 정리로 카운트 감소) 처리 방식 |
| 📦 보류 | 기본 탐색 → M(집계) → N(시맨틱) · `(public)` 라우트그룹 · 슬라이더 엣지 · eslint 9→10 | 착수 미정 |

**범위 상태**: A(공유 클립)·J(단축키)·P(배포) 종료. **G 진행 중** — M·N·I·H·F·C는 G 이후 재평가(M·N은 G가 토대). 경위는 `done.md`.

---

## ▶️ Phase G — 큐레이터 프로필 (발견 통로) — **활성**

> 근거: `product.md` Direction G. **범위 한 줄**: 작성자를 "표시"가 아니라 **탭 가능한 발견 통로**로 심는다 — 공유 표면에 정체성 → `/curator/[id]` 도착지 → 큐레이터의 다른 클립.

### 선결정 (locked 2026-07-21, ✅는 방향 확정이지 구현 완료가 아님 — R4)

- ✅ **프로필 노출** = 유저 행이 있으면 자동(플래그 없음, `name`만 사용 → 마이그레이션 0)
- ✅ **도착지** = `/curator/[id]`, 라우트 키 = better-auth `user.id`. **404는 유저 행이 없을 때만**(2026-07-24 개정) — 공개 클립 0은 빈 상태 UI + `noindex`
- ✅ **닉네임 설정** = `/settings` 편집 페이지(better-auth `updateUser`). GNB엔 진입 링크만
- ✅ **아바타** = 이니셜 원형(닉네임 첫 글자 + `user.id` 해시 배경색). 외부 의존·저장소 0 → `components/curatorAvatar.tsx`
- ✅ **공개-프로필 필드 위치**(locked 2026-07-23) = 별도 `Profile` 테이블 없이 better-auth `User`에 직접(A안). 다른 관심사 필드가 오면 그때 분리(B 전환선). memory `profile-fields-on-user`
- ⛔ **제외** = 팔로우·알림·좋아요(YAGNI + 익명 제약)
- ✅ **닉네임 정체성**(locked·구현 2026-07-28) = 생성 시 `Anonymous {4자리}` 자동생성, 표시-시점 폴백 없음 → G-1a로 완료. 경위는 `done.md`
- 🎁 TTL cron은 이미 공개 클립 보유자 제외 → owner 보존에 추가 작업 없음

### 체크리스트

- [x] **G-1b 닉네임 편집** (브라우저 검증 2026-07-21 · `f41be2a`) → `done.md`
- [x] **G-2 작성자 API** (실서버 검증 2026-07-21 · `f41be2a`) → `done.md`
- [x] **G-3 도착지 프로필** (2026-07-24 · `447bec7`·`2e3f644`) → `done.md`
- [x] **G-1a 기본 닉네임 자동생성** (브라우저 검증 2026-07-28) → `done.md`
- [x] **G-4 통로 연결** (브라우저 확인 2026-07-28) → `done.md`
- [ ] **G-5 bio 편집 경로** ▶️ **활성** — 클라 `inferAdditionalFields<typeof auth>()`([lib/authClient.ts](lib/authClient.ts) 미적용) + `/settings` bio 폼(닉네임 폼 패턴 재사용). 이게 있어야 bio가 채워짐(현재 항상 `null`)
  - 서버 `additionalFields.description`은 있으나([lib/auth.ts:8-12](lib/auth.ts#L8-L12)) **`required: false`가 빠졌다** — better-auth는 미지정 시 required 취급이라 DB는 `String?`인데 입력 타입만 필수가 되는 불일치. 같이 고칠 것
  - ⚠️ `additionalFields`엔 **공개-표시 필드만** — 다른 관심사면 별도 테이블(B 전환선)

### 🧹 G-3 전환이 남긴 잔재 (R4·R8)

- [ ] **미사용 데이터 경로 처분** — 서버 컴포넌트가 Prisma를 직접 부르며 **호출자 0**이 됨: `app/api/curator/[id]/route.ts` · `useCuratorProfile` · `curatorKeys` · `parseCuratorProfile`(`CuratorProfile` 타입만 prop으로 생존)
  - **① 삭제 권장**(YAGNI, 복구는 git) — 남겨두면 API 응답에 `_count`가 없어 페이지와 형태가 갈린 채 방치된다
- [ ] **프로필 목록 「더보기」 부재** — [curatorProfile.tsx:15](features/curator/components/curatorProfile.tsx#L15)가 `usePublicClipList`(무한쿼리)를 쓰면서 `fetchNextPage`/`hasNextPage` 미노출. 헤더는 서버 count를 보여주는데 목록은 20개에서 멈춰 **어긋난다**(클립 21개 이상에서 발현). `/explore`엔 있음([explore/page.tsx:58-69](app/explore/page.tsx#L58-L69))
  - 같이: 프로필은 빈 상태가 생 `<div>`이고 error 분기가 없음 — `/explore`의 `EmptyState`와 불일치

### 🧹 잔여 dead code (별건, 착수 미정)

- [ ] `features/video/utils/time.ts`의 **`minuteTickFormatter`·`generateRandomNumber` 호출자 0** — 삭제 후보
  - G-1a에서 `generateRandomNumber`를 **의도적으로 재사용하지 않았다**(시간 포맷 모듈·video 피처라 위치가 틀렸고, `lib/auth.ts`가 video에 의존하게 됨). 여전히 호출자 0이므로 예정대로 삭제
- [ ] **미사용 의존성 3건** — `date-fns`·`@tabler/icons-react`·`classnames`(각각 `Intl.DateTimeFormat`·lucide·`cn`으로 대체됨). 위 dead export와 한 커밋으로

### 순서

선행검증 → G-1b → G-2 → G-3 → G-1a → G-4 → **G-5**. G-5가 끝나면 Phase G는 「G-3 잔재」 정리만 남는다.
`userId`가 URL에 노출되나 익명 cuid(비-PII) → 수용.

---

## 🔒 열림 — 검증·소규모 (별건)

**cron 인증** (배포는 2026-07-20 완료, fail-closed 가드 적용됨 → `done.md`)

- [ ] `/api/cron/cleanup`을 `Authorization` 헤더 없이 호출 → 401 확인
- [ ] `CRON_SECRET`이 Vercel에 실제로 들어갔는지 확인

> ⚠️ **`Bearer undefined`로 찔러보지 말 것** — 뚫려 있으면 그 호출이 `deleteMany`를 실행해 계정·클립이 cascade 삭제된다. 확인은 대시보드에서, 프로브는 헤더 없음/임의 값으로만.

**배포 UX 결함** (V-1·V-2 본체 완료 → `done.md`)

- [ ] **플레이리스트 URL → `videoId` null → 썸네일이 플레이스홀더** (2026-07-28 발견, G-4 작업 중)
  - `https://www.youtube.com/playlist?list=PL...`은 경로가 `/playlist`고 `v` 파라미터가 없어 [extractVideoId](lib/youtube.ts#L39-L55)가 **null**을 반환한다. 저장은 통과한다 — 능동 차단을 안 하기로 한 결정(2026-06-24, memory `playlist-out-of-scope`)대로다
  - **문제는 "퇴화"가 아니라 불일치**다. 플레이어(`youtube-video-element`)는 `list` ID 폴백으로 **실제 재생에 성공**하는데, 카드만 [clipCard.tsx:23-24](features/video/components/clipCard.tsx#L23-L24)에서 `thumbnailUrl(null) → undefined`라 플레이스홀더로 뜬다. 내용은 멀쩡한데 목록에선 깨진 클립처럼 보인다
  - OG도 같다 — [ogThumbnail](lib/youtube.ts#L89)이 `null`을 즉시 반환해 공유 카드에 이미지가 없다. 셋 중 [watchUrl](lib/youtube.ts#L77-L79)만 `fallback` 인자로 대비돼 있다
  - 선택지: ⓐ 저장 시 거부(위 결정 번복) ⓑ `list` ID로 썸네일 유도 ⓒ 플레이스홀더를 "깨짐"이 아니라 의도된 상태로 보이게 디자인. **범위 재확인 필요** — 플레이리스트가 범위 외라면 ⓐ가 정직하다
- [ ] **폴백 썸네일이 오류 화면처럼 읽힌다** — `public/fullback_video_thumbnail_placeholder.svg` (2026-07-28)
  - **문구가 사실과 다르다**: 「재생할 영상이 없습니다」라고 쓰여 있으나 위 항목대로 **영상은 실제로 재생된다.** 없는 건 썸네일뿐인데 콘텐츠가 없다고 단언한다 → 「썸네일을 불러올 수 없어요」 정도의 약한 표현으로
  - **`fullback`이 30px 텍스트로 화면에 노출된다** — `fallback` 오타이자 내부 용어다. 사용자에게 보일 이유가 없고 디버그 흔적처럼 읽힌다. 파일명도 같은 오타(`fullback_...`) — 파일명까지 고치면 [clipCard.tsx:24](features/video/components/clipCard.tsx#L24) 참조도 함께 수정
  - 하드코딩 hex(`#1e293b`·`#0f172a`·`#94a3b8`)로 **항상 어두운 카드**라 라이트 테마에서 홀로 튄다. SVG 에셋이라 테마 토큰을 못 받는 구조 — 색을 옅게 가거나 컴포넌트로 대체할지 판단 필요(불변 제약 「하드코딩 hex 금지」의 예외 지점)
  - 에디터 export 산물이라 모든 노드에 중복 인라인 `style`이 붙어 있다. 손볼 김에 정리
- [ ] **루트 `og:image` 없음** — 홈·`/explore` 공유 시 이미지 없는 카드. 1200×630 정적 에셋 필요
- [ ] **`convertIndicatorFormat` 자릿수 불일치** — `0:33 ~ 02:35`처럼 분 자리 zero-pad가 들쭉날쭉. OG description에 그대로 노출됨. 고치면 편집 리드아웃·클립 목록이 함께 바뀌므로 별건

> `robots.txt`/`sitemap.ts`는 범위 밖.

---

## ❓ 미결정 — 좋아요 도입

V-3 실사용 진단(2026-07-20)의 남은 한 갈래. 배경·경위는 `done.md`.

- [ ] **도입 여부 + TTL 제약 처리 방식**
  - 익명 유저에도 `id`가 있어 1인 1좋아요 dedup은 성립
  - 다만 **TTL cron이 30일 비활성 익명 유저를 삭제**하는데 공개 클립 보유자만 제외 대상이라, *좋아요만 누른* 유저는 정리되고 cascade로 **좋아요 수가 시간이 지나며 줄어든다**
  - 선택지: 카운트를 비정규화 컬럼으로 들고 가기 / TTL 제외 조건에 "좋아요 보유" 추가

---

## 📦 보류 (착수 미정)

| 항목 | 내용 |
|------|------|
| 기본 탐색 → M → N | `/explore`는 최신순 커서 페이지네이션뿐 — 정렬·검색·필터 전무. 기본 탐색 없이 N(시맨틱)부터 가면 토대가 빈다. M(집계 히트맵)은 클립이 쌓여야 그림이 나옴 |
| `(public)` 라우트 그룹 | 로그아웃 방문자 레이아웃 분리 미적용 — 평범 라우트 유지 |
| 슬라이더 썸 포커스 + ←/→ 동시발화 엣지 | 필요 시 재개(YAGNI) |
| eslint 9→10 | `eslint-plugin-react`(전이 의존)가 eslint 10 비호환 — 상류 지원 시 U-4 재개 |

> **주의(플레이어 계열 작업 시)**: mute는 controlled prop 유지 — controls off라 우리 버튼 외 mute 변경 경로가 없어 desync 불가(YAGNI).
