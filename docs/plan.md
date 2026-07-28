# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> **불변 제약**(모든 후속 작업에 유효): `Player.tsx` 순수 UI 유지(store 미참조, props만) · cascade(`onDelete: Cascade`) 유지 · 하드코딩 hex 금지(디자인 시스템 계층). 현재 값·근거는 `research.md`.

---

## 🎯 지금 할 일 — 한눈에

> **활성 = Phase G / G-4.** A·J·P와 G-1b·G-2·G-3 완료 → `done.md`. 나머지는 대기·보류.
> (이 표가 유일한 진입점 — 상세는 아래 해당 섹션)

| 상태 | 항목 | 남은 내용 |
|------|------|-----------|
| ▶️ **활성** | **G-4** 통로 연결 | 작성자 링크 + OG 작성자명. **착수 전 제약 3건** ↓ |
| ⏭️ 다음 | **G-5** bio 편집 경로 | 클라 `inferAdditionalFields` + `/settings` bio 폼 + `required:false` 누락 |
| 🧹 정리 | **G-3 잔재** | 미사용 데이터 경로 4개 · 프로필 목록 「더보기」 부재 |
| 🧹 정리 | **dead code** | `time.ts` 미사용 export 2건 · 미사용 의존성 3건 |
| 💤 대기 | **G-1a** 기본 닉네임 자동생성 | G-4의 "Anonymous" 결정에 따라 앞당겨질 수 있음 |
| 🔒 검증 | **cron 인증** | 헤더 없이 401 확인 + `CRON_SECRET` Vercel 반영 확인 |
| 🐛 소규모 | 루트 `og:image` 없음 · `convertIndicatorFormat` 자릿수 | 각각 별건 분리 |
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
- ⚠️ **닉네임 정체성** = "생성 시 `generateName` 자동생성 → 표시-시점 fallback 불필요"로 정했으나 **전제(테스트 유저 전량 삭제)가 미실행이라 아직 유효하지 않다.** 상세는 G-4 제약 3번
- 🎁 TTL cron은 이미 공개 클립 보유자 제외 → owner 보존에 추가 작업 없음

### 체크리스트

- [x] **G-1b 닉네임 편집** (브라우저 검증 2026-07-21 · `f41be2a`) → `done.md`
- [x] **G-2 작성자 API** (실서버 검증 2026-07-21 · `f41be2a`) → `done.md`
- [x] **G-3 도착지 프로필** (2026-07-24 · `447bec7`·`2e3f644`) → `done.md`
- [ ] **G-4 통로 연결** ▶️ **활성** — ClipCard·ClipViewer에 작성자(→`/curator/[id]`) + `CuratorAvatar` 재사용. `/clip/[id]` OG description에 작성자명 포함
  - 데이터 전제 충족: `/api/video/public`·`clip/[id]` 서버 조회 모두 `user{id,name}` 반환. 현재 [clip/[id]/page.tsx:34](app/clip/[id]/page.tsx#L34) description엔 작성자명 없음

  **착수 전 처리할 제약 3건** (2026-07-27 코드 대조)

  1. **prop 타입이 작성자를 못 받는다** — [clipCard.tsx:8](features/video/components/clipCard.tsx#L8)·[clipViewer.tsx:14](features/video/components/clipViewer.tsx#L14)가 `Video`를 받는다. `PublicClip`으로 상향 필요(`clip/[id]/page.tsx`는 이미 `include:{user}`로 넘기지만 타입엔 안 흐름)
  2. ⛔ **`DEFAULT_ANON_NAME` 크로스임포트 금지에 걸린다** — 상수가 [nicknameForm.tsx:14](features/auth/components/nicknameForm.tsx#L14)(`features/auth`)에 있고 [eslint.config.mjs](eslint.config.mjs)가 `features/video → features/auth`를 에러로 금지. **eslint 프로브로 실재 확인**(1 error). 상수를 중립 위치(`lib/`·`components/`)로 먼저 이동할 것 → `rules.md` R9
  3. ❓ **"Anonymous" 표시 결정** — G-1a 미착수라 익명 유저 `name`이 **전부 `"Anonymous"`**. 지금 붙이면 `/explore` 카드가 죄다 "Anonymous"로 깔린다. ⓐ G-1a 선행 ⓑ 카드에도 폴백 문구 ⓒ 기본 이름이면 작성자 줄 숨김
     - 위 선결정은 "표시-시점 fallback 불필요"인데 [gnb.tsx:29-30](components/gnb.tsx#L29-L30)은 이미 폴백("닉네임 미설정")을 쓴다 — **결정과 코드가 갈린 상태**라 여기서 재확정(R4)
- [ ] **G-5 bio 편집 경로** — 클라 `inferAdditionalFields<typeof auth>()`([lib/authClient.ts](lib/authClient.ts) 미적용) + `/settings` bio 폼(닉네임 폼 패턴 재사용). 이게 있어야 bio가 채워짐(현재 항상 `null`)
  - 서버 `additionalFields.description`은 있으나([lib/auth.ts:8-12](lib/auth.ts#L8-L12)) **`required: false`가 빠졌다** — better-auth는 미지정 시 required 취급이라 DB는 `String?`인데 입력 타입만 필수가 되는 불일치. 같이 고칠 것
  - ⚠️ `additionalFields`엔 **공개-표시 필드만** — 다른 관심사면 별도 테이블(B 전환선)
- [ ] **G-1a 기본 닉네임 자동생성** — `generateName`으로 구별 기본 닉네임(예: `큐레이터-{짧은난수}`) + 기존 테스트 유저 정리

### 🧹 G-3 전환이 남긴 잔재 (R4·R8)

- [ ] **미사용 데이터 경로 처분** — 서버 컴포넌트가 Prisma를 직접 부르며 **호출자 0**이 됨: `app/api/curator/[id]/route.ts` · `useCuratorProfile` · `curatorKeys` · `parseCuratorProfile`(`CuratorProfile` 타입만 prop으로 생존)
  - **① 삭제 권장**(YAGNI, 복구는 git) — 남겨두면 API 응답에 `_count`가 없어 페이지와 형태가 갈린 채 방치된다
- [ ] **프로필 목록 「더보기」 부재** — [curatorProfile.tsx:15](features/curator/components/curatorProfile.tsx#L15)가 `usePublicClipList`(무한쿼리)를 쓰면서 `fetchNextPage`/`hasNextPage` 미노출. 헤더는 서버 count를 보여주는데 목록은 20개에서 멈춰 **어긋난다**(클립 21개 이상에서 발현). `/explore`엔 있음([explore/page.tsx:58-69](app/explore/page.tsx#L58-L69))
  - 같이: 프로필은 빈 상태가 생 `<div>`이고 error 분기가 없음 — `/explore`의 `EmptyState`와 불일치

### 🧹 잔여 dead code (별건, 착수 미정)

- [ ] `features/video/utils/time.ts`의 **`minuteTickFormatter`·`generateRandomNumber` 호출자 0** — 삭제 후보
- [ ] **미사용 의존성 3건** — `date-fns`·`@tabler/icons-react`·`classnames`(각각 `Intl.DateTimeFormat`·lucide·`cn`으로 대체됨). 위 dead export와 한 커밋으로

### 순서

선행검증 → G-1b → G-2 → G-3 → **G-4** → G-5. Phase 단위 전제는 충족됐지만 **G-4는 위 제약 3건을 먼저 처리해야 착수 가능**하다.
`userId`가 URL에 노출되나 익명 cuid(비-PII) → 수용.

---

## 🔒 열림 — 검증·소규모 (별건)

**cron 인증** (배포는 2026-07-20 완료, fail-closed 가드 적용됨 → `done.md`)

- [ ] `/api/cron/cleanup`을 `Authorization` 헤더 없이 호출 → 401 확인
- [ ] `CRON_SECRET`이 Vercel에 실제로 들어갔는지 확인

> ⚠️ **`Bearer undefined`로 찔러보지 말 것** — 뚫려 있으면 그 호출이 `deleteMany`를 실행해 계정·클립이 cascade 삭제된다. 확인은 대시보드에서, 프로브는 헤더 없음/임의 값으로만.

**배포 UX 결함** (V-1·V-2 본체 완료 → `done.md`)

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
