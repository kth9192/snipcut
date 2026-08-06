# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> **불변 제약**(모든 후속 작업에 유효): `Player.tsx` 순수 UI 유지(store 미참조, props만) · cascade(`onDelete: Cascade`) 유지 · 하드코딩 hex 금지 — **단 Tailwind/CSS 캐스케이드 밖 3곳은 예외**(목록·이유는 `research.md` 스타일 시스템). 현재 값·근거는 `research.md`.

---

## 🎯 지금 할 일 — 한눈에

> **Phase G 종료**(2026-08-03) → `done.md`.
> **기본 탐색 — 제목 검색 종료(2026-08-05)** → `done.md`. 정렬·큐레이터 필터는 범위에서 뺐다.
> **활성: Phase R — 계정 승격(익명 → Google).** 방향 확정 2026-08-06, **착수 허가 대기.**
>
> ⛔ **배포 상태는 여기 적지 않는다** — `git fetch` 후 `git log origin/main`으로 본다. 이 줄은 **두 번 낡았다**(2026-08-03 "프로덕션이 최신" → 이후 작업으로 무효 / 2026-08-06 "10커밋 미배포" → **stale ref를 읽은 오판**, PR #45로 이미 병합돼 있었다). 파생 가능한 값이라 문서에 두면 반드시 썩는다.

| 상태 | 항목 | 남은 내용 |
|------|------|-----------|
| 🚧 **활성** | **Phase R — 계정 승격** | Google OAuth + `onLinkAccount` 이관. ⚠️ **cascade 데이터 파괴 위험** — 아래 섹션 |
| ⏸ 후행 | 좋아요 · 북마크 | Phase R 위에 얹힌다 — 아래 「좋아요」 섹션 |
| 📦 보류 | 정렬 · 큐레이터 필터 → M(집계) → N(시맨틱) · `(public)` 라우트그룹 · 슬라이더 엣지 · eslint 9→10 | 착수 미정 |
| 💤 여지 | 커스텀 도메인 | `snipcut.vercel.app`은 제3자 점유 → `snipcut-app`으로 확정. `.com` 외 TLD는 비어 보임. **급하지 않다** — `metadataBase` 자동 도출이라 나중에 붙여도 비용 동일. **단** brand verification을 받기로 하면 선행일 수 있다(가설 — Phase R 섹션) |

**범위 상태**: A(공유 클립)·J(단축키)·P(배포)·**G(큐레이터 프로필)** 종료. M·N·I·H·F·C 재평가 대기. 경위는 `done.md`.

---

## 🏁 Phase G — 종료 (2026-08-03)

큐레이터 프로필(발견 통로) 전 단계 완료 → **선결정·경위·잔재 처분 전부 `done.md`**. 유지 규칙 2건만 여기 남긴다:

- `additionalFields`엔 **공개-표시 필드만**. 다른 관심사(비공개 설정·분석)면 별도 테이블(B 전환선)
- 프로필 데이터가 또 필요하면 **API를 되살리지 말 것** — 서버 컴포넌트 직접 조회가 유일한 읽기 경로다(`_count` 때문). `research.md` 「프로필엔 API가 없다」

**다음 방향은 Phase R(계정 승격)로 확정**(2026-08-06). 기본 탐색 중 **제목 검색은 출하됐고**(`done.md`), 정렬·큐레이터 필터는 각각 선행 조건이 있어 미뤘다(아래 📦 보류). M·N·I·H·F·C는 여전히 재평가 대기.

---


## 🚧 Phase R — 계정 승격 (익명 → Google) · 착수 허가 대기

**왜**: 좋아요·북마크는 「개인에게 물린 상태」인데, 익명 유저의 유일한 식별자는 **쿠키**다. 브라우저 변경·시크릿 모드·쿠키 삭제·30일 TTL 넷 중 **TTL만이 cron 문제**고 나머지 셋은 TTL을 없애도 남는다. **복귀하려면 쿠키 밖 식별자가 필요하고 그게 계정이다** — 우회로가 없다.

### 확정된 결정 (2026-08-06)

| 항목 | 결정 | 기각안과 이유 |
|---|---|---|
| provider | **Google** | GitHub 기각 — 처리방침 없이 착수 가능해 더 쌌지만, "개발자 전용 서비스" 신호를 준다. **유튜브가 구글**이라 콘텐츠 출처와 인증이 같은 생태계인 점이 결정적 |
| 수집 범위 | **`email`만** | `name`·`image` 기각 — 이미 익명 닉네임 체계(+G-1b 편집)가 있어 불필요하고, 구글 실명이 큐레이터 이름으로 뜨는 게 서비스 컨셉과 어긋난다. 수집을 줄이면 처리방침도 짧아진다 |
| brand verification | **안 받는다** | 로그인 **기능에는 영향이 없다**(앱 이름·로고 표시 문제). 받으려면 Search Console 도메인 소유 확인이 걸려 커스텀 도메인 결정까지 끌려온다 — 부수 작업이 본 작업보다 커진다. 되돌리기 싼 축이라 나중에 붙인다 |
| 익명 진입 | **유지** | 포트폴리오 방문자에게 가입을 강제하면 아무도 안 본다. 승격은 선택지로만 얹는다 |

### 실측 — 구글 요구사항 (2026-08-06, 공식 문서)

- **처리방침 + 이용약관 둘 다 필수.** [브랜딩 문서](https://support.google.com/cloud/answer/15549049) 원문: *"These links are required for all external production apps."* → **정적 페이지 2장**, 앱 도메인 호스팅 + 홈페이지 링크
- **심사(verification)는 불필요.** [사용자 인증 정보 문서](https://support.google.com/cloud/answer/13463073) 원문: *"If your app utilizes only non-sensitive scopes, it is not mandatory for your app to complete the app verification process."* — `email`·`profile`·`openid`는 전부 non-sensitive
- brand verification 요건 4종은 홈페이지·처리방침·**Search Console 도메인 소유 확인**·구글 브랜딩 가이드 ([verification requirements](https://support.google.com/cloud/answer/13464321))
- ❓ **미확정**: 미인증 앱의 동의 화면에 *무엇이* 표시되는지는 공식 문서에 없다. `Authorized domains`가 `snipcut-app.vercel.app` 같은 공용 서브도메인을 받는지도 미확인 — **둘 다 콘솔에서 관측해야 확정**(R10). brand verification을 건너뛰므로 지금은 착수 조건이 아니다

### ⚠️ 최대 위험 — `onLinkAccount` 없이 붙이면 클립이 전멸한다

better-auth 1.6.25 설치본 `plugins/anonymous/index.mjs:144-158` 직접 확인:

```
onLinkAccount 훅 await
  → disableDeleteAnonymousUser(기본 false) || isSameUser || newSessionIsAnonymous 면 return
  → deleteUserSessions(익명id) → deleteUser(익명id)
```

`Video.user`는 `onDelete: Cascade`다. **훅을 구현하지 않은 채 소셜 로그인만 붙이면 승격하는 순간 그 사람의 클립이 전부 삭제된다** — 데이터를 지키려는 기능이 정확히 반대로 동작한다.

> **순서 제약(R2)**: `socialProviders` 추가와 `onLinkAccount` 구현은 **반드시 같은 PR**로 묶는다. 중간 상태로 배포되면 그 창 동안 승격한 유저의 데이터가 사라지고, 되돌릴 방법이 없다.

### 착수 전 확인할 것 (R6 — 도구로)

- [ ] **마이그레이션이 필요한가** — `Account`에 소셜용 컬럼(`providerId`·`accessToken`·`idToken`…)이 이미 다 있고 `User.email`도 `@unique`다. **스키마 변경 없이 될 가능성이 높다**. `prisma migrate status`로 확정
- [ ] **익명 유저의 `email`이 지금 무엇인가** — 플러그인이 `emailDomainName`/`generateRandomEmail`로 임시 주소를 채우는 것으로 보인다(`useSession.ts`가 `email`을 읽는다). 랜덤 생성값이면 개인정보가 아니므로 처리방침 서술이 달라진다

### 미결정 — 승격 시 무엇을 이관하는가

`Video.userId` 이관은 **필수**다. 문제는 `name`·`description`이다:

- 무조건 승계하면 **이미 그 구글 계정으로 가입한 적 있는 유저**가 새 브라우저에서 익명으로 쓰다 로그인할 때 **기존 계정의 닉네임·소개가 파괴된다**. `onLinkAccount`는 `newUser`가 신규인지 기존인지 직접 알려주지 않는다
- 후보 ①: **`Video`만 이관**, 이름은 `mapProfileToUser`로 새 랜덤 익명 이름 생성 → KISS·안전. 대신 승격 직후 닉네임이 바뀐 것처럼 보인다
- 후보 ②: 신규 생성일 때만 승계 → UX는 낫지만 신규 판별이 지저분하다

> 추천은 ①. 닉네임 편집(G-1b)이 이미 있어 사용자가 즉시 되돌릴 수 있다.

### TTL에 생기는 구멍

cron은 `isAnonymous: true`만 잡는다(`app/api/cron/cleanup/route.ts`). **소셜 계정은 정리 대상에서 완전히 빠져 영구 보존된다.** 처리방침의 「보유·이용기간」을 쓰려면 이걸 먼저 선언해야 한다 — **「탈퇴 시까지」로 선언**이 추천안(방치 계정 정책 신설은 YAGNI). 선언 없이 방치하는 것과 선언하는 것은 다르다.

삭제권 자체는 이미 구현돼 있다 — `DELETE /api/auth/clean`이 cascade로 계정·클립을 전부 지운다. 보유기간(TTL 30일)·최소수집(`disableIpTracking: true`)도 이미 코드에 있어, **처리방침은 코드를 서술만 하면 된다.**

### R11의 전제가 좁아진다

R11은 better-auth 취약점을 *"magic-link·email-OTP 경로인데 이 앱은 `anonymous()`만 쓴다 — 취약 경로가 애초에 없다"*로 기각했다. **소셜 provider가 붙으면 그 근거를 재사용할 수 없다.** 다음 audit 판정 때 「anonymous만 쓴다」를 이유로 쓰지 말 것.

---

## 🔒 열림 — 검증·소규모 (별건)

**cron 인증** — ✅ **전부 종료** (2026-08-03)

- [x] `CRON_SECRET`이 Vercel Production에 설정됨 (대시보드 확인)
- [x] **실제 호출 검증** — 프로덕션에 정상 시크릿으로 요청 → `200 {"deleted":0,"cutoff":"2026-07-04T00:45:12.311Z"}`. 라우트·시크릿·DB 접근 3단 전부 확인. `cutoff`가 정확히 30일 전이라 `INACTIVE_DAYS` 계산도 정상(`deleted:0`은 조건 대상이 없다는 뜻이지 실패가 아니다)
- [x] 401 판정 로직은 `test/cron-auth.test.ts` 6케이스로 커버(헤더 없음·스킴·대소문자·공백·빈 시크릿·`Bearer undefined`)
- [x] **`dev` → `main` 병합** (PR #42·#43·#44) → **fail-closed 가드 배포됨.** 시크릿 없이 호출 시 프로덕션이 `401` 반환하는 것으로 확인

> ⚠️ 확인용으로 `Bearer undefined`를 프로덕션에 보내지 말 것 — 뚫려 있으면 그 호출 자체가 계정·클립을 cascade 삭제한다.
> 💡 Hobby 플랜은 로그 보존이 짧아 지난 실행 이력을 못 본다. 판정은 위처럼 **정상 시크릿 직접 호출**이 가장 확실하다(cron이 어차피 매일 하는 일이라 추가 위험 없음).

**배포 UX 결함** (V-1·V-2 본체 완료 → `done.md`)

- [x] **플레이리스트 페이지 URL 거부** (2026-08-03) → `done.md`
- [x] **폴백 썸네일이 오류 화면처럼 읽힌다** (2026-08-03) → `done.md`
- [x] **루트 `og:image` + 브랜드 락업** (2026-08-03) → `done.md`
- [x] **`convertIndicatorFormat` 자릿수 불일치** (2026-08-03) → `done.md`

> `robots.txt`/`sitemap.ts`는 범위 밖. 이 묶음은 **전부 종료**.

**의존성 취약점** — ✅ **전부 종료** (2026-08-03). `pnpm audit` 34건 → **0건**. 경위·실측은 `done.md`, 교훈은 R11.

- [x] 직접 의존 3종 bump — `next` 16.2.9→**16.2.12**(혼자 9건) · `better-auth` 1.6.19→**1.6.25** · `postcss` 8.5.15→**8.5.25**
- [x] 전이 의존 10종 → `pnpm-workspace.yaml`의 `overrides:`
- [x] 검증 — 테스트 21건 · 린트 클린 · `next build` · `prisma migrate status` 통과, `/_next/image` 실호출로 sharp 동작 확인

> ⚠️ **override는 부채다.** 전부 상위가 아직 안 올려서 당겨온 것이니, 상위가 따라오면 해당 줄을 지운다. 특히 **`sharp`는 next가 선언한 `^0.34.5` 범위 밖**(0.35.3)이라 next 업그레이드 시 매번 재확인할 것.
> `eslint` 9→10 보류(📦)와는 별건 — 그쪽은 `eslint-plugin-react` 비호환이 원인이다.

---

## ⏸ 좋아요 · 북마크 — Phase R 후행

V-3 실사용 진단(2026-07-20)의 남은 한 갈래. 배경·경위는 `done.md`. **도입 방향은 2026-08-06 논의로 정리됐고, 착수는 Phase R 뒤다.**

**설계 방침 — 두 관심사를 분리한다**

- **집계 신호(랭킹)** 는 유저 소멸과 무관해야 한다 → `Like.userId`를 nullable + **`onDelete: SetNull`**. 유저가 지워져도 표는 남는다("고아 표"). Postgres 유니크 인덱스는 NULL 충돌을 내지 않으므로 `@@unique([videoId, userId])` dedup과 공존한다
- **개인 상태(북마크)** 는 계정에 물린다 → Phase R이 선행인 이유

**기각안 2건**

| 안 | 기각 이유 |
|---|---|
| 비정규화 컬럼만 (Like 행은 cascade) | 진실의 출처가 소멸해 카운트를 **영영 재계산할 수 없다.** 삭제된 유저가 재방문하면 새 익명 id로 또 +1 — 이중 계표가 검증 불가능하게 누적 |
| TTL 제외 조건에 "좋아요 보유" 추가 | **TTL 정책이 무력화된다.** 좋아요 한 번이 계정 영생 티켓이 되고, 남는 정리 대상은 비용이 거의 없는 "아무것도 안 한 유저"뿐 |

**비정규화는 여전히 필요하다 — 다만 이유가 TTL이 아니라 정렬이다**

인기순은 정렬 키가 non-unique(0 동률 다수)라 현재의 단일 `id` 커서가 깨진다. 복합 키셋 `(likeCount, id)`가 필요한데 Prisma `cursor`는 유니크 필드만 받고, `orderBy: { likes: { _count } }`는 **키셋과 조합 불가**(where절에 집계값을 못 쓴다). → `Video.likeCount`를 정렬용 캐시로 두고 `Like` 행을 진실의 출처로 유지하면, drift가 의심될 때 `COUNT(likes)`로 재계산할 수 있다.

> Phase R이 끝나면 익명 표의 휘발이 **버그가 아니라 가입 유인**이 된다 — "로그인하면 유지됩니다"가 비로소 성립하는 문장이 된다.

---

## 📦 보류 (착수 미정)

| 항목 | 내용 |
|------|------|
| 정렬 | **커서 재설계가 선행**(`research.md` — `id desc` + `cursor:{id}`라 정렬을 바꾸면 커서가 깨진다). 길이순은 `duration` 컬럼 추가(마이그레이션), 인기순은 좋아요 도입이 전제 |
| 큐레이터 필터 | 이름을 쳐서 후보를 고르는 **타이프어헤드 UI**가 필요. 라이브 검색이라 `/explore`를 클라이언트로 되돌려야 한다 → `done.md` 기각 항목 참조 |
| M → N | 제목 검색은 출하됨. M(집계 히트맵)은 클립이 쌓여야 그림이 나오고, N(시맨틱)은 그 위 |
| `(public)` 라우트 그룹 | 로그아웃 방문자 레이아웃 분리 미적용 — 평범 라우트 유지 |
| 슬라이더 썸 포커스 + ←/→ 동시발화 엣지 | 필요 시 재개(YAGNI) |
| eslint 9→10 | `eslint-plugin-react`(전이 의존)가 eslint 10 비호환 — 상류 지원 시 U-4 재개 |

> **주의(플레이어 계열 작업 시)**: mute는 controlled prop 유지 — controls off라 우리 버튼 외 mute 변경 경로가 없어 desync 불가(YAGNI).
