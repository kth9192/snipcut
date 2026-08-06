# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> **불변 제약**(모든 후속 작업에 유효): `Player.tsx` 순수 UI 유지(store 미참조, props만) · cascade(`onDelete: Cascade`) 유지 · 하드코딩 hex 금지 — **단 Tailwind/CSS 캐스케이드 밖 3곳은 예외**(목록·이유는 `research.md` 스타일 시스템). 현재 값·근거는 `research.md`.

---

## 🎯 지금 할 일 — 한눈에

> **Phase G 종료**(2026-08-03) → `done.md`.
> **기본 탐색 — 제목 검색 종료(2026-08-05)** → `done.md`. 정렬·큐레이터 필터는 범위에서 뺐다.
> **활성: Phase R — 계정 승격(익명 → Google).** 착수 2026-08-06. **R-1(약관·처리방침) 종료**, 다음은 R-2(구글 콘솔) — **R-1 배포가 선행**이다.
>
> ⛔ **배포 상태는 여기 적지 않는다** — `git fetch` 후 `git log origin/main`으로 본다. 이 줄은 **두 번 낡았다**(2026-08-03 "프로덕션이 최신" → 이후 작업으로 무효 / 2026-08-06 "10커밋 미배포" → **stale ref를 읽은 오판**, PR #45로 이미 병합돼 있었다). 파생 가능한 값이라 문서에 두면 반드시 썩는다.

| 상태 | 항목 | 남은 내용 |
|------|------|-----------|
| 🚧 **활성** | **Phase R — 계정 승격** | R-1 ✅ → **R-2(콘솔) 대기.** ⚠️ **cascade 데이터 파괴 위험** — 아래 섹션 |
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


## 🚧 Phase R — 계정 승격 (익명 → Google) · 진행 중

**왜**: 좋아요·북마크는 「개인에게 물린 상태」인데, 익명 유저의 유일한 식별자는 **쿠키**다. 브라우저 변경·시크릿 모드·쿠키 삭제·30일 TTL 넷 중 **TTL만이 cron 문제**고 나머지 셋은 TTL을 없애도 남는다. **복귀하려면 쿠키 밖 식별자가 필요하고 그게 계정이다** — 우회로가 없다.

### 진행

| | 내용 | 상태 |
|---|---|---|
| R-1 | `/privacy` 개정 · `/terms` 신규 · 푸터 링크 | ✅ 2026-08-06 |
| R-2 | Google Cloud Console + env 2종(`GOOGLE_CLIENT_ID`·`GOOGLE_CLIENT_SECRET`) | ⏳ **R-1 배포가 선행** — 구글이 동의화면 설정 때 두 URL에 실제로 접근한다 |
| R-3 | 코드 **1 PR** — `socialProviders` + `onLinkAccount` + GNB 3분기 | 대기. **쪼개면 데이터가 죽는다**(아래). **스키마 변경 0** — `Account`에 소셜 컬럼이 이미 다 있고 `User.email`도 `@unique`다 |
| R-4 | 검증 4케이스 — 승격·재로그인·**기존 계정에 두 번째 승격**·탈퇴 | 대기 |

### 확정된 결정 (2026-08-06)

| 항목 | 결정 | 기각안과 이유 |
|---|---|---|
| provider | **Google** | GitHub 기각 — 처리방침 없이 착수 가능해 더 쌌지만, "개발자 전용 서비스" 신호를 준다. **유튜브가 구글**이라 콘텐츠 출처와 인증이 같은 생태계인 점이 결정적 |
| 수집 범위 | **`email`만** — `disableDefaultScope: true` + `scope: ["openid","email"]` | ① `name`·`image` 수집 기각 — 익명 닉네임 체계(+G-1b 편집)가 이미 있고, 구글 실명이 큐레이터 이름으로 뜨는 게 컨셉과 어긋난다. ② **기본 스코프를 받아 `mapProfileToUser`로 버리는 안도 기각** — 안 받는 것과 받아서 버리는 것은 다르다. 스코프를 줄이면 이름·사진이 **전송 자체가 안 되고** 동의 화면도 짧아진다 |
| 이관 범위 | **`Video`만**(①). 이름은 `mapProfileToUser`가 새 익명 닉네임을 생성 | ② 「신규 생성일 때만 승계」 기각 — `onLinkAccount`가 신규/기존을 안 알려줘 `createdAt` 휴리스틱이 필요한데, 오판하면 **기존 계정의 닉네임·소개가 파괴**된다. ①엔 그 경로가 아예 없다. 승격 직후 닉네임이 바뀌어 보이는 건 G-1b 편집으로 즉시 되돌릴 수 있다 |
| 익명 진입 | **유지** | **「익명을 빼고 구글만 남기는 안」 기각**(2026-08-06 재검토) — ① 처리방침·약관은 **구글이 요구**하는 것이라 익명을 빼도 안 없어지고, 수집 대상만 100%로 넓어진다 ② 포트폴리오의 유일한 입구가 미인증 앱 동의 화면이 된다(brand verification을 안 받기로 한 결정과 정면 충돌) ③ 익명은 이미 출하돼 있어 제거가 **삭제 마이그레이션**이다 — 추가보다 되돌리기 비싸다 |
| brand verification | **안 받는다** | 로그인 **기능에는 영향이 없다**(앱 이름·로고 표시 문제). 받으려면 Search Console 도메인 소유 확인이 걸려 커스텀 도메인 결정까지 끌려온다 — 부수 작업이 본 작업보다 커진다. 되돌리기 싼 축이라 나중에 붙인다 |

### 실측 (2026-08-06)

- **처리방침 + 이용약관 둘 다 필수.** [브랜딩 문서](https://support.google.com/cloud/answer/15549049) 원문: *"These links are required for all external production apps."* → R-1에서 출하
- **심사(verification)는 불필요.** [사용자 인증 정보 문서](https://support.google.com/cloud/answer/13463073) 원문: *"If your app utilizes only non-sensitive scopes, it is not mandatory for your app to complete the app verification process."* — `email`·`profile`·`openid`는 전부 non-sensitive
- brand verification 요건 4종은 홈페이지·처리방침·**Search Console 도메인 소유 확인**·구글 브랜딩 가이드 ([verification requirements](https://support.google.com/cloud/answer/13464321))
- **익명 유저의 `email`은 `temp@<nanoid>.com`** — `emailDomainName` 미설정이라 이 경로를 탄다(`anonymous/index.mjs:21`). 랜덤 생성값이라 개인정보가 아니고, 처리방침이 「익명은 수집 없음」을 선언하는 근거가 이것이다. 단 DB엔 값이 있으므로 **처리방침에 "실제 주소가 아니다"를 명시**해 뒀다
- **Preview 배포에선 구글 로그인이 안 된다** — redirect URI는 완전 일치여야 하는데 Vercel Preview 도메인은 배포마다 바뀐다. 검증은 **로컬(`http://localhost:8080/api/auth/callback/google`)과 프로덕션**에서만
- ❓ **미확정**: 미인증 앱의 동의 화면에 *무엇이* 표시되는지는 공식 문서에 없다. `Authorized domains`가 `*.vercel.app` 같은 공용 서브도메인을 받는지도 미확인 — **둘 다 R-2에서 콘솔로 관측해야 확정**(R10)

### ⚠️ 최대 위험 — `onLinkAccount` 없이 붙이면 클립이 전멸한다

better-auth 1.6.25 설치본 `plugins/anonymous/index.mjs:144-158` 직접 확인:

```
onLinkAccount 훅 await
  → disableDeleteAnonymousUser(기본 false) || isSameUser || newSessionIsAnonymous 면 return
  → deleteUserSessions(익명id) → deleteUser(익명id)
```

`Video.user`는 `onDelete: Cascade`다. **훅을 구현하지 않은 채 소셜 로그인만 붙이면 승격하는 순간 그 사람의 클립이 전부 삭제된다** — 데이터를 지키려는 기능이 정확히 반대로 동작한다.

**대응 — 삭제 권한을 플러그인에서 뺏어온다.** `disableDeleteAnonymousUser: true`로 위 암묵적 삭제를 끄고, `onLinkAccount`에서 **이관과 삭제를 `$transaction` 하나로** 묶는다. 이관이 실패하면 삭제도 롤백되므로 "훅이 throw했는데 라이브러리가 이미 지웠을까"를 걱정할 여지가 없어진다.

> **순서 제약(R2)**: `socialProviders` 추가와 `onLinkAccount` 구현은 **반드시 같은 PR**로 묶는다. 중간 상태로 배포되면 그 창 동안 승격한 유저의 데이터가 사라지고, 되돌릴 방법이 없다.
> **함정 — `newUser`는 세션 객체다**(`index.mjs:149`가 `newSession`을 그대로 넘긴다). `newUser.user.id`이지 **`newUser.id`가 아니다**. 틀리면 `updateMany`가 `undefined`로 0건 갱신한 뒤 그대로 삭제가 진행된다.
> **함정 — `overrideUserInfoOnSignIn`을 켜지 말 것.** 기존 유저의 `name`·`image` 갱신은 이 플래그 안에만 있다(`oauth2/link-account.mjs:67`). 켜면 재로그인마다 구글 프로필이 덮어써 「email만 수집」과 이관 범위 ①이 동시에 무너진다.
> ⚠️ `disableDeleteAnonymousUser: true`는 `/delete-anonymous-user` 엔드포인트도 400으로 막는다(`index.mjs:102`). 앱이 그 엔드포인트를 부르지 않는지 확인하고 켤 것.

### TTL — 선언 완료 (R-1에 반영)

cron은 `isAnonymous: true`만 잡는다(`app/api/cron/cleanup/route.ts`). **소셜 계정은 정리 대상에서 완전히 빠져 영구 보존된다.** 방치 계정 정책 신설은 YAGNI로 두고 **「탈퇴 시까지」로 선언**하는 안을 채택, 처리방침에 명시했다.

**공개 클립 예외는 클립이 아니라 계정 단위다** — 조건이 `video: { none: { isPublic: true } }`라, 공개 클립을 하나라도 가진 계정은 **그 계정과 비공개 클립까지 전부** 자동 삭제에서 빠진다. 처리방침이 "공개 클립이 보존된다"로 잘못 쓰고 있어 R-1에서 정정했다.

삭제권·최소수집은 이미 코드에 있어 **처리방침은 코드를 서술만 하면 됐다** — `DELETE /api/auth/clean`(cascade), TTL 30일, `disableIpTracking: true`. 단 IP 미수집의 저장 형태는 문서가 틀려 있었다 → `research.md` 「인증·세션 전략」.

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
