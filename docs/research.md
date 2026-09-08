# 코드베이스 현황

> **이 문서가 「현재 진실」의 정본이다** — 값·근거·제약, 그리고 **종료된 작업이 남긴 지뢰**까지. 완료 경위는 `done.md`, 활성 작업은 `plan.md`, 방향은 `product.md`.
> 마지막 코드 대조: 2026-08-26(디자인 언어 전환·클립 삭제 확인·슬라이더 토큰화까지 반영).

---

## 서비스 개요

**핵심 가치**: 유튜브 영상의 특정 구간을 저장하고 구간 반복 재생 + 공개 클립 공유·발견.

쇼츠 개념이 생기기 전에 만들어진 서비스로, 사용자가 직접 원하는 구간을 잘라 반복 소비하는 방식 — 쇼츠의 원형이라 할 수 있다. 현재 리뉴얼은 이 기획을 쇼츠가 보편화된 지금 시점으로 현대화하는 것이 목표.

**브랜드**: 이름 `Snipcut` + 디스크립터 `유튜브에서 좋아하는 구간만`. 카피 단일 소스는 `lib/brand.ts`, 마크+이름 조합은 `components/wordmark.tsx`. 소프트웨어 맥락에서 `snip`은 Windows Snipping Tool 때문에 **화면 캡처**로 먼저 읽히므로(같은 이름의 스크린샷 도구가 실존) 이름을 혼자 두지 않고 디스크립터를 항상 붙인다 — 경위는 `done.md`.

**현재 주소**(2026-08-03 이전 완료): 저장소 `kth9192/snipcut` · 배포 `snipcut-app.vercel.app`. `snipcut.vercel.app`은 제3자 점유라 못 쓴다. `.vercel.app` 서브도메인은 **Vercel 프로젝트 이름**에서 파생되며 Domains 탭에서 고르는 값이 아니다 — 바꾸려면 프로젝트 이름을 바꾼다. 경위·함정은 `done.md`.

포트폴리오 공개 버전이라 **익명 계정이 기본**이다 — 방문자에게 가입을 강제하지 않는다. 2026-08-06부터 구글 계정 연결이 **선택지로** 얹혔고(Phase R), 연결하면 브라우저를 바꿔도 클립이 따라온다.

### 사용자 플로우

```
1. 로그인       → 익명 계정 자동 생성 (better-auth anonymous)
2. URL 입력     → YouTube 영상 로드 (t= / start= / end= 쿼리 파라미터 지원)
3. 구간 조정    → 슬라이더로 시작/끝 시간 설정
4. 저장         → 클립으로 DB 저장 (name, startAt, endAt, videoUrl, youtubeId)
5. 클립 재생    → 저장된 클립 선택 시 해당 구간 반복 재생
6. 공유         → 공개 토글(또는 링크 복사 시 publish-on-share) → /clip/[id] 공유
7. 이탈         → 구글 계정: GNB 로그아웃(세션만 종료) 또는 /me 탈퇴
                  익명: 「나가기」(= 탈퇴) 하나뿐 — GNB에 로그아웃이 없다
```

> **익명에겐 로그아웃이 없다(2026-08-14, B-0)**: 쿠키가 유일한 식별자라 `signOut()`은 가역적이지 않은데(재로그인은 **새 유저**를 만든다) 계정·클립은 남아 본인이 지울 수도 비공개로 돌릴 수도 없었다. 그래서 GNB 로그아웃은 `!session.isAnonymous`로 가리고, 익명의 이탈은 `/me`의 「나가기」(= `withdraw`) 하나로 합쳤다. ⚠️ **불리언 하나가 두 사용자군을 동시에 뒤집는 자리다** — 조건이 뒤집혀 들어간 적이 실제로 있다.

> **휘발 정책 재설계(Phase A)**: 로그아웃=삭제는 폐기됐다. 익명 계정·클립은 보존되고, **30일 비활성 + 공개 클립 없음**인 익명 계정만 TTL cron이 정리한다. 공개 클립 보유 계정은 durable. 영구 삭제는 명시적 **탈퇴**(`withdraw`)로만. 근거: `product.md` 운영 기조 결정.

### 핵심 기능

| 기능 | 설명 |
|------|------|
| 구간 반복 | react-player 3에서 `currentTime` 폴링(250ms)으로 `currentMax` 도달 감지 → 시작점 seek (U-2) |
| URL 파싱 | `extractYoutubeId`로 canonical 11자 `youtubeId` 추출(youtu.be·watch·shorts·nocookie 호스트 지원) |
| 클립 저장 | 제목 + 구간(startAt/endAt) + 원본 URL + `youtubeId`를 DB에 저장 |
| 클립 목록 | 저장 클립 편집(홈에서 재생)·공유 페이지 열기(공개분만)·공개 토글·링크 복사(publish-on-share)·**삭제(확인 다이얼로그)**. 커서 페이지네이션 + 「더 보기」 |
| 공유 페이지 | `/clip/[id]` 공개 클립 정규 상세(서버 렌더 + OG 메타) |
| 공개 갤러리 | `/explore` 최신순 무한쿼리 + "더 보기" 버튼 · 제목 검색(GET 폼 → `?title=`) |
| 익명 세션 | 로그인 → 임시 계정 / 이탈은 「나가기」 하나(= 계정·클립 삭제, 위 참조) |
| 계정 승격 | `/me` 계정 섹션에서 구글 계정 연결 → 클립을 그대로 들고 이관. 로그아웃 상태의 구글 로그인은 GNB에 별도로 있다(쿠키를 지운 사람의 복귀 경로) |
| 내 프로필 | `/me` **허브**(프로필 폼·계정·스포크 카드) + 스포크 셋 `/me/clips`·`/me/liked`·`/me/bookmarked`. `app/me/layout.tsx`는 **컨테이너와 로그인 게이트만** 갖는다(2026-09-04에 레일이 나갔다) — 진입로는 GNB 아바타 드롭다운이고 허브는 그와 **일부러 겹친다**. `/curator/[id]`는 내 클립에서 **공개분만 추린 투영**이다 |

---

## 기술 스택 — 선택 근거만

> 패키지·버전 목록은 `package.json`이 정본. 여기엔 **파일을 봐도 안 나오는 이유**만 적는다.

Next.js 16 App Router + Prisma/NeonDB + better-auth(anonymous) 조합. 서버 상태는 React Query, 클라 상태는 Zustand, 경계 검증은 zod.

- **SWR → React Query 전환 완료**(커밋 `d4036e4`). 서버 상태는 전부 `@tanstack/react-query`.
- **React Compiler 활성**(2026-07-28, `reactCompiler: true` · `compilationMode` 기본 `'infer'`). 한 달간 "라이브러리 비호환"으로 꺼뒀으나 **실제 원인은 우리 코드의 훅 명명 위반** — zustand 스토어가 `systemStore`라 컴파일러가 훅으로 못 알아보고 조건문 안으로 넣었다. `useSystemStore`로 개명해 해소(R3, memory `react-compiler-hook-naming`).
  - **스토어·커스텀 훅은 예외 없이 `use` 접두사** — 2026-08-03부터 `eslint.config.mjs`의 `no-restricted-syntax`가 강제한다(`create(fn)`·`create<T>()(fn)` 둘 다). 그전엔 린트도 컴파일러도 못 잡았다(둘 다 **이름으로만** 판별하기 때문).
  - ⚠️ `babel-plugin-react-compiler` `1.0.0` vs Next 16.2.9가 테스트한 `0.0.0-experimental-1371fcb-20260227`. peer가 `"*"`(optional)이라 어긋나도 경고 없음.
- **ESLint 10 보류** — `eslint-plugin-react`가 eslint 10 비호환(`context.getFilename` 제거). **직접 의존이 아니라 `eslint-config-next` 경유 전이 의존**이라 우리가 못 고치고 상류 갱신을 기다려야 한다(U-4).
- **모듈 경계 룰** — `eslint.config.mjs`가 `features/auth` ↔ `features/video` 상호 임포트를 **에러로 금지**한다. 두 feature가 공유할 상수·타입은 feature 밖(`lib/`·`components/`)에 둘 것 → R9.
- **`typedRoutes: true`**(2026-08-21) — `<Link href>`·`router.push`의 경로가 **컴파일에서 검증된다.** 유니온은 `.next/dev/types/routes.d.ts`에 자동 생성되고 `next-env.d.ts`가 참조한다. 켜기 전엔 없는 경로도 `tsc` exit 0이었다(프로브로 확인). ⚠️ **경로를 배열·객체로 모을 땐 `as const`가 필수** — 없으면 `href`가 `string`으로 넓어져 `RouteImpl`에 대입되지 않는다(TS2322). 동적 경로(`` `/clip/${id}` ``·`` `/curator/${id}` ``) 넷은 켠 뒤에도 그대로 통과했다.
- **날짜를 화면에 그릴 땐 로케일·타임존을 고정한다** — 서버는 UTC, 브라우저는 KST라 안 고정하면 서로 다른 문자열을 만들어 **하이드레이션 불일치**가 난다. `Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul" })`. 2026-07-20 `formatClipDate()`에서 실측했고, **2026-09-03에 생성일이 피드에서 기각되며 소비자가 0곳이 되어 코드는 걷혔다**(기각 사유는 `done.md` 「레터박스에 들어갈 자격」). 지금 저장소에 날짜를 그리는 곳은 없다 — 다시 그릴 때 이 줄이 정본이다.
- **`docs/`는 prettier 대상이 아니다**(`.prettierignore`, 2026-08-21) — 파이프를 패딩하면 한국어 표 한 줄이 수백 자가 되고 diff가 안 읽힌다. `plan.md`는 「한 항목 = 한 줄」 구조라 특히 그렇다. 실제로 한 번 걸려 `done.md` diff가 554줄로 부풀었고 그중 실질은 96줄이었다.
- **테스트 위치** — 앱 코드가 아니라 루트 `test/`. `vitest.config.ts`가 `@/` alias를 tsconfig와 맞춘다 — **없으면 `@/`를 임포트하는 모듈은 테스트에서 못 불러온다**(2026-08-03 추가).
- **빌드** — `build`가 `prisma migrate deploy && next build`라 **배포 시 마이그레이션이 자동 적용**된다. dev 포트는 8080.
- **pnpm 설정은 `pnpm-workspace.yaml`이 정본** — pnpm 11에서 `overrides`·`allowBuilds`가 이리로 옮겨갔다. `package.json`의 `pnpm.*`에 쓰면 **경고 없이 무시된다**(2026-08-03 실측, R11). `package.json`에 남은 `pnpm.onlyBuiltDependencies`는 그래서 죽은 값이다.
- **`overrides:` 10건은 취약점 해소용 부채** — 전부 상위가 아직 안 올려서 당긴 것이라 상위가 따라오면 지운다. ⚠️ **`sharp`(0.35.3)만 next가 선언한 `optionalDependencies: ^0.34.5` 범위 밖**이다 — 해소선이 0.35.0인데 next가 아직 안 올렸다. `/_next/image` 실호출로 동작은 확인했으나(`done.md`), **next 업그레이드 때마다 재확인 대상**.

---

## 인증·세션 전략

better-auth **stateful 세션**(DB `Session` row + 쿠키) 채택 — stateless JWT 아님. 익명 데모라 access/refresh token 회전이 애초에 불필요한 구조다.

- **갱신**: sliding expiration(`updateAge`/`expiresAt`)으로 서버가 활동 중 세션을 자동 연장 → **클라이언트 refresh token 로직 불필요**(서버가 투명하게 처리).
- **수명은 30일**(`auth.ts`의 `session.expiresIn`, 2026-08-14). 기본값 7일을 그대로 두면 TTL·처리방침(30일)보다 **정체성이 23일 먼저 죽는다** — 익명은 쿠키가 유일한 식별자라 그게 사라지면 계정으로 못 돌아온다.
  - **값을 바꾸면 기존 세션에도 소급된다** — 갱신 판정이 `expiresAt - expiresIn + updateAge <= now`인데(`api/routes/session.mjs`) `expiresIn`을 늘리면 좌변이 과거로 밀려 **모든 기존 세션이 다음 조회에서 즉시 갱신**되고 `expiresAt`은 `now + 새 expiresIn`으로 다시 잡힌다. 배포 직후 세션당 UPDATE 1회가 도는 셈. 반대로 **줄이면** 좌변이 미래로 밀려 한동안 갱신이 멈추고 옛 만료일이 그대로 산다 — 줄이는 변경은 즉시 반영되지 않는다.
  - `updateAge` 기본값은 1일(`create-context.mjs`) — 명시하지 않았다.
  - **반대 방향(TTL을 7일로 줄여 맞추기)은 기각.** 정합만 보면 그쪽도 맞지만 **보관 기능은 시간을 전제한다** — 일주일짜리 보관함은 값어치가 얇고 승격을 유도할 창도 좁아진다. 좋아요는 순간의 반응이라 짧아도 되지만 북마크는 다르다.
- **취소**: `Session` row 삭제로 즉시 무효화(탈퇴·cron 정리). stateless JWT의 "취소 불가 → 단기 토큰 → refresh 필요" 문제 자체가 없음.
- **익명 특성**: 만료된 익명 세션은 재인증할 자격증명이 없음 → 재로그인은 갱신이 아니라 **빈 새 계정 생성**. 그래서 401은 "복구" 대상이 아니라 "종료"가 맞다.
- **401 처리(구현 완료 2026-07-02)**: `lib/axios.ts` response 인터셉터 한 곳에서 토스트 + `authClient.signOut()`으로 수렴 → UI가 로그아웃 상태로 자연 복귀. 가드: `Promise.reject` 재던짐 · `/auth/*` 제외 · 병렬 dedupe 플래그. 상세 `done.md`.
  - ⚠️ **이 경로는 `useSession().logout()`을 거치지 않는다** — `authClient.signOut()`을 인터셉터가 직접 부른다. 그래서 UI에서 로그아웃 버튼을 숨겨도(`plan.md` B-0, 익명은 GNB 로그아웃 비노출) **이 경로는 막히지 않는다.** 익명이 일시적 401을 한 번 맞으면 그 자리에서 세션이 끊기는데, 쿠키가 유일한 식별자라 그 계정은 영구히 도달 불가가 된다(계정·클립은 남은 채). UI 레벨 가드로는 닫을 수 없는 구멍이다.
- **axios 유지(fetch 미채택)**: 401 인터셉터를 전송 계층 한 곳에 두려는 게 주 근거. axios가 비-2xx 자동 throw(→RQ 에러 인식)·JSON 파싱·인터셉터를 무료 제공(fetch면 셋 다 수동 재구현). 규모상 fetch로도 가능하나(의존성 절감) 동작·검증된 얇은 계층 교체는 이득 0·회귀 리스크라 유지(YAGNI). 대안: RQ `QueryCache onError`.
- **프로필 필드**: 공개-표시 필드는 별도 `Profile` 테이블 없이 better-auth `User`에 직접(A안 — `name`·`image`와 같은 관심사). 앱에서 쓰려면 **서버 `user.additionalFields` + 클라 `inferAdditionalFields<typeof auth>()` 양쪽**이 필요하다(G-5에서 둘 다 적용). **다른 관심사**(비공개 설정·분석) 필드가 생기면 그때 별도 테이블로 분리(B 전환선).
  - ⚠️ `additionalFields`의 `required` **기본값은 `true`**(`@better-auth/core` `DBFieldAttributeConfig`). nullable 컬럼엔 `required: false`를 명시하지 않으면 DB 스키마와 입력 타입이 어긋난다.
  - ⚠️ `authClient`에서 `auth`를 참조할 땐 **`import type`** — 값 임포트하면 Prisma·Neon이 브라우저 번들로 딸려간다.
- **닉네임**: 익명 유저 `name`은 생성 시 `anonymous({ generateName })`으로 `Anonymous {1000~9999}` 자동 부여(G-1a, 2026-07-28). 편집은 `/me`에서 `updateUser({name})`. **표시 규칙: 폴백 없음** — 이름은 항상 채워져 있으므로(`User.name`이 non-null) 어느 표면이든 값을 그대로 렌더한다. "미설정" 상태와 판별 상수(`DEFAULT_ANON_NAME`)는 폐기됐다.
  - ⚠️ `generateName`이 빈 문자열을 반환하면 플러그인이 `|| "Anonymous"`로 되돌린다(`anonymous/index.mjs:46`) — 포맷을 바꿀 땐 non-empty 보장 필수.
  - 이름에 unique 제약이 없어 4자리 중복은 가능하나, 라우트 키가 `user.id`라 기능 영향 없음.
  - **URL 식별자 승격안(미착수)**: 예쁜/안정적 URL이 필요해지면 표시용 `name`과 **분리된 `username @unique`(+인덱스) 슬러그 필드**를 추가한다(트위터 @handle식 — 표시 이름을 바꿔도 URL 불변). `name`을 URL 키로 쓰는 안은 기각 — 유니크 제약이 없어 `findFirst({where:{name}})`가 동명이인 시 **엉뚱한 사람을 조용히 반환**한다. 프로필 URL을 슬러그로 바꾸자는 요청이 오면 이 안을 제시할 것.
- **계정 승격(익명 → Google, 2026-08-06)**: `socialProviders.google` + `anonymous({ onLinkAccount })`. **스키마 변경 없이 붙었다** — `Account`에 소셜 컬럼이 이미 다 있고 `User.email`도 `@unique`다.
  - **수집은 이메일뿐**: `disableDefaultScope: true` + `scope: ["openid","email"]`. 기본값 `["email","profile","openid"]`를 끈 것이라 **이름·사진은 버리는 게 아니라 전송 자체가 오지 않는다.** `mapProfileToUser`가 빈 `name`을 익명 닉네임 체계로 채운다.
  - ⚠️ **`overrideUserInfoOnSignIn`을 켜지 말 것.** 기존 유저의 `name`·`image` 갱신은 이 플래그 안에만 있다(`oauth2/link-account.mjs:67`). 켜면 재로그인마다 구글 프로필이 덮어써 **사용자가 정한 닉네임이 초기화된다.** 꺼져 있을 때 `User.updatedAt`이 재로그인·재승격에도 불변인 것으로 실측 확인.
  - ⚠️ **삭제 권한을 플러그인에서 가져왔다** — `disableDeleteAnonymousUser: true`로 암묵적 삭제를 끄고, 클립 이관과 익명 유저 삭제를 `$transaction` 하나로 묶는다. 그 대가로 **플러그인이 훅 *뒤*에 치던 가드**(`isSameUser`·`newSessionIsAnonymous`, `anonymous/index.mjs:153-155`)가 무력해져 훅 앞에 직접 넣었다. **이 두 줄을 지우면 방금 로그인한 계정을 지우고 클립까지 cascade로 날린다.**
  - `onLinkAccount`의 `newUser`는 **세션 객체**다(`index.mjs:149`) — `newUser.user.id`이지 `newUser.id`가 아니다. 타입이 `Record<string, any>` 교차라 오타가 `any`로 통과하므로 컴파일러가 안 잡는다.
  - **승격은 「이관」이다 — 플러그인이 강제한 모델이라 선택지가 아니다.** `onLinkAccount`는 sign-in/callback의 **after 훅**에서 불린다(`anonymous/index.mjs:120-165`). 그 시점엔 구글 로그인이 **이미 별도 `User` 행을 만들었고**(`ctx.context.newSession`, 138행) 세션 쿠키도 그쪽으로 넘어가 있다. 「익명 계정을 그대로 두고 구글 자격증명만 붙이는」 승격 — `userId`가 안 바뀌어 이관 자체가 필요 없는 모델 — 은 **이 플러그인으로 불가능하다.** 두 행이 이미 존재한 뒤에 훅이 온다.
  - ⚠️ **사용자 소유 테이블이 하나 늘면 `onLinkAccount`도 같이 늘어난다.** 2026-08-13에 `Like`가 빠져 있던 것을 고쳤다 — 클립만 옮기고 표는 `SetNull`로 고아가 되어, 승격한 본인이 자기 표를 취소하지 못하고 다시 눌러 중복 계상되는 상태였다. **북마크(2026-08-14)에서는 지켰다** — 스키마와 이관을 같은 커밋에 넣었다. 이 경고가 실제로 작동한 첫 사례이므로, 다음 테이블도 같은 방식으로 묶는다.
  - 유니크 제약이 걸린 테이블(`Like.@@unique([videoId, userId])`)은 `updateMany`로 못 옮긴다 — 승격 대상이 이미 같은 클립을 좋아요했으면 충돌한다. Prisma의 `skipDuplicates`는 **`createMany`에만** 있으므로, **걷어내고 다시 심는** 형태로 옮긴다(좋아요 라우트의 멱등 패턴과 같다). 비정규화 캐시(`likeCount`)는 그 뒤 `groupBy`로 다시 센다.
  - `Bookmark`도 같은 제약이라 같은 형태다(2026-08-14). 차이는 둘뿐 — **카운터가 없어 `groupBy` 재계산이 통째로 빠지고**(이관 블록의 길이 차이는 거의 전부 비정규화 컬럼의 유무에서 온다), `userId`가 `Cascade`라 트랜잭션 끝의 계정 삭제가 익명 행을 알아서 걷어간다. 그래서 `deleteMany`는 정합성엔 불필요한데 **`Like` 블록과 모양을 맞추려고 남겼다** — 한 훅 안에 두 블록이 나란히 있으면 다른 모양이 곧 질문이 된다.
  - **env 이름은 우리가 정한다** — better-auth 1.6.25는 `GOOGLE_CLIENT_ID` 류를 자동으로 읽지 않는다(dist 전수 확인). 누락 시 **빌드는 통과하고 로그인 버튼을 누르는 순간** `CLIENT_ID_AND_SECRET_REQUIRED`로 터진다.
  - **Preview 배포에선 동작하지 않는다** — redirect URI 완전 일치가 필요한데 Vercel Preview 도메인이 배포마다 바뀐다. 등록된 건 `http://localhost:8080/...`과 프로덕션 둘뿐.
- **익명 유저의 `email`**: `temp@<nanoid>.com`(`anonymous/index.mjs:21`, `emailDomainName` 미설정 경로). **실재하지 않는 자동 생성 식별자**라 개인정보가 아니고, 처리방침이 「익명은 수집 없음」을 선언하는 근거다. ⚠️ 화면에 노출하면 정체불명 주소가 보이므로 **`isAnonymous` 분기 밖에서 `session.email`을 렌더하지 말 것**(`/me` 계정 섹션이 그 분기를 쓴다).
- **TTL은 소셜 계정을 잡지 않는다**: cron이 `isAnonymous: true`만 지운다 → 소셜 계정은 **탈퇴 시까지 보존**이고 처리방침에 그렇게 선언돼 있다. 익명 쪽 예외도 **계정 단위**다 — `video: { none: { isPublic: true } }`라 공개 클립이 하나라도 있으면 그 계정의 **비공개 클립까지** 함께 남는다.
- **IP 미수집**: `auth.ts`에 `advanced.ipAddress.disableIpTracking: true`. `Session.ipAddress` 컬럼은 better-auth 스키마라 남아 있으나 값이 안 채워진다 — ⚠️ **`null`이 아니라 빈 문자열 `''`이다**(2026-08-06 프로덕션 DB 실측: 전체 세션 중 `ipAddress: ''` 100%, `null` 0건). `where: { ipAddress: null }`로 확인하면 0건이 나와 **"IP를 수집 중"이라는 정반대 결론**에 도달한다. 반대로 `userAgent`는 실제로 저장된다 — 처리방침이 서술해야 하는 건 이쪽이다.
- **앱 주소는 `lib/appUrl.ts` 한 곳**(2026-08-03). `metadataBase`(og 절대주소)와 better-auth `baseURL`은 auth 서버가 같은 앱 안에 있어 **항상 같은 값**이므로 단일 소스로 합쳤다. Vercel에선 `VERCEL_PROJECT_PRODUCTION_URL`에서 자동 도출되므로 도메인이 바뀌어도 환경변수를 손댈 필요가 없다(커스텀 도메인은 `NEXT_PUBLIC_APP_URL`로 오버라이드).
  - ⚠️ **`BETTER_AUTH_URL` 환경변수는 코드가 안 읽어도 better-auth가 직접 읽는다.** `authClient`에 `baseURL`이 없어 브라우저에선 `window.location.origin`으로 풀리는데, **프리렌더 중엔 `window`가 없어** 이 환경변수로 폴백한다. 스킴 없는 값(`snipcut.vercel.app`)이 들어 있으면 `/_not-found` 프리렌더에서 `Invalid base URL`로 **빌드가 깨진다**. 값이 아예 없으면 정상 통과하므로, 배포 환경에는 **두지 않는 쪽이 맞다**.
  - ⚠️ Vercel이 주는 도메인 값에는 스킴이 없다 — `https://`를 코드에서 붙인다.

> **설계 근거(면접용)**: "익명 클립 데모라 stateless JWT 대신 better-auth stateful 세션(sliding expiration)을 택했다. 세션 연장은 서버가 자동 처리하므로 클라이언트 refresh token 로직이 불필요하고, 401은 세션 완전 만료/취소라는 예외 상황이라 단일 response 인터셉터에서 로그아웃 처리로 수렴시켰다."

---

## 디렉터리 구조

```
app/                          # api/ 라우트는 아래 「API 명세」 표 참조
├─ clip/[id]/page.tsx         # 공개 클립 상세 (서버) + generateMetadata OG
├─ curator/[id]/page.tsx      # 프로필 (서버) — Prisma 직접 조회 + _count + 0클립 noindex
├─ me/page.tsx                # 허브 — 프로필 폼 · 계정 섹션 · 스포크 카드 셋 (하어라인 + 소캡스 라벨). h1「내 프로필」
├─ me/{clips,liked,bookmarked}/page.tsx   # 스포크 셋 (2026-08-21 분리). 각자 h1을 그린다(레일이 없어졌다)
├─ me/layout.tsx              # 컨테이너 + 로그인 게이트만. **공유하는 건 인증 경계 하나뿐**이라 `/me/*` 2단 URL이 지는 의미도 그것이다
└─ page.tsx                   # 메인 워크스페이스 (UI 상태만, 비즈니스 로직 없음)
   (explore·privacy·not-found·loading·layout·globals.css·queryProvider는 이름대로)

features/{auth,curator,video}/  # api·components·hooks·stores·types·utils 하위 분리
├─ auth/components/profile-form.tsx   # 닉네임(2~20자 필수)+소개(160자, 선택) 통합 폼 — updateUser 1회
├─ curator/types/curator.ts           # CuratorProfile — 서버 페이지 → 뷰 prop 계약(런타임 파서 없음)
├─ video/components/player.tsx        # react-player 3 래퍼 (currentTime 폴링 루프) — 순수 UI, store 미참조. **밖으로 아무것도 안 내보낸다**(children·onPlayingChange 없음). 영상 전체를 덮는 버튼이 유일한 재생 토글이고 aria-label도 거기 하나뿐이다
├─ video/components/clip-stage.tsx    # 상세(→피드)의 조립 — 프레임 격자(레터박스·스테이지·레터박스) 소유 + volume·isMuted. 스테이지가 가운데 행, 크롬이 하단 행
├─ video/components/clip-chrome.tsx   # 하단 레터박스 행 — 타임바 + 음소거·볼륨. **재생 버튼은 없다**(영상 자체가 컨트롤러). 스테이지와 행이 달라 겹칠 수가 없어 z 순서·pointer-events가 필요 없다
├─ video/components/clip-timebar.tsx  # 진행 표시 겸 탐색 — rAF로 scaleX 직접 쓰기(state 미경유). 드래그 중 영상을 세워 player의 루프 폴링과 안 싸운다. ⚠️ scale-* 유틸을 붙이면 안 된다(v4는 scale 프로퍼티라 인라인 transform과 합성돼 폭이 0이 된다)
├─ video/components/volume-slider.tsx # react-range. 바탕이 어두운 프레임(--stage)이라 색 기준은 --on-media. 알파는 color-mix(`/25`는 Tailwind 문법이라 CSS에서 깨진다)
├─ video/hooks/use-video-hotkeys.ts   # editable 플래그로 편집키 게이트 — fail-closed(R5)
├─ video/components/clip.tsx          # 내 클립 행 — onSelect **필수 prop**(옵셔널로 되돌리지 말 것, 아래)
├─ video/components/clip-card.tsx     # 갤러리 카드 — PublicClip. 작성자 줄은 showAuthor로 제어(프로필에선 off)
├─ video/components/clip-viewer.tsx   # 공개 클립 상세 본문 — 영상은 ClipStage에 위임, playerRef만 소유(단축키가 컨테이너에 하나여야 해서)
├─ video/components/{clip-list,explore-list,bookmarked-list,liked-list}.tsx  # 목록 넷 — 전부 useInfiniteQuery + 「더 보기」
├─ video/types/video.ts               # Video · PublicClip(+ClipAuthor) · zod 요청 스키마
└─ video/utils/time.ts                # convertSliderFormat·convertIndicatorFormat·formatClipDate

lib/
├─ auth.ts                    # better-auth 서버 (anonymous + generateName + Prisma + additionalFields.description)
├─ authClient.ts              # 클라 인스턴스 — anonymousClient + inferAdditionalFields(auth는 import type)
├─ api.ts                     # ApiResponse<T>={result,meta?} + ApiError() 헬퍼
├─ axios.ts                   # baseURL /api — 401 인터셉터 + toastApiError
├─ cron-help.ts               # isAuthorizedCron() — 시크릿 미설정 시 fail-closed
├─ pagination.ts              # PAGE_SIZE·readCursor·paginate·cursorArgs — 커서 규약 단일 소스(2026-08-24)
└─ youtube.ts                 # extractYoutubeId(url) · thumbnailUrl·ogThumbnail·watchUrl
   (db.ts=PrismaNeon, utils.ts=cn)

components/gnb.tsx            # 전역 헤더. 아바타 + 닉네임이 **드롭다운 트리거**다(폴백 없음) — 2026-09-04에 `/me` 링크에서 바뀌었다. `sm` 미만은 우측을 통째로 숨기고 `gnb-menu`가 대신 선다(CSS 두 벌)
components/gnb-menu.tsx       # 모바일 전용 시트 메뉴(2026-09-08). 항목의 라벨·경로는 `lib/gnb-navs.ts`가 정본이고 드롭다운과 공유한다 — **모양은 공유하지 않는다**
components/curator-avatar.tsx # 이니셜 원형 (닉네임 첫 글자 + user.id 해시 hue)
   (footer·brand-mark·spinner·Toast·global-toast·empty-state·section-label·ui/*는 이름대로)
   ⚠️ kebab 미이관이 **6개**다(2026-09-04 — 08-25엔 8개였고 그 전엔 2개로 적혀 있었다):
   components/googleButton·Toast · features/curator/components/curatorProfile ·
   hooks/useSession · lib/appUrl·authClient.
   `stores/systemStore.ts`는 **의도된 예외**(아래 훅 명명 절). 이관은 `plan.md` 「자잘」.

test/                         # vitest — 앱 코드가 아니라 루트에 분리
```

> 전체 파일 목록은 `ls`/`find`로 확인. 위에는 **이름만 봐선 모르는 것**만 남겼다.

**설정 파일 중 함정 2가지**

- `next.config.ts` `allowedDevOrigins: ["*.trycloudflare.com"]` — **YouTube 임베드가 localhost를 봇월로 막아** 터널 경유로 테스트해야 한다. 지우면 개발 중 영상이 안 뜬다.
- `next.config.ts` `images.remotePatterns`에 `i.ytimg.com` — 썸네일이 여기서 온다. 빠지면 `next/image`가 거부한다.

> **구조 변화**: ① 옛 features/auth/components/Header.tsx → 앱 전역 `components/gnb.tsx`로 승격(**백틱은 「지금 있다」는 주장이라 없어진 쪽엔 안 쓴다** — 검사 2). ② Phase G에서 `features/curator/` 신설. ③ 프로필 페이지는 **서버 컴포넌트가 Prisma를 직접 조회** — API·RQ 훅을 경유하지 않는 유일한 읽기 경로.
>
> ⚠️ **`Clip`의 `onSelect`를 옵셔널로 되돌리지 말 것** — 이 컴포넌트는 원래 `useVideoControl().loadClip`을 직접 잡아 「홈에 마운트된다」를 암묵 전제했고, 플레이어 없는 `/me`에선 눌러도 아무 일이 없었다(**R5와 같은 구조**). 옵셔널로 두면 호출자가 기본값에 기대 같은 전제가 되살아난다. 지금은 `useVideoControl` import까지 지워서 되돌리면 린트가 잡는다.

---

## DB 스키마

> ⚠️ **`DATABASE_URL`은 Neon의 unpooled 엔드포인트여야 한다** (호스트에 `-pooler`가 **없는** 쪽).
> `build`가 `prisma migrate deploy && next build`이고 datasource에 `directUrl`이 없어 **URL 하나가 런타임 쿼리와 마이그레이션을 겸한다.** pooled(`-pooler` = PgBouncer 트랜잭션 모드)로 바꾸면 마이그레이션이 쓰는 advisory lock·prepared statement가 살아남지 못해 **런타임은 멀쩡한데 배포 빌드만 깨진다** — 원인 찾기 고약한 형태다.
> Neon 대시보드는 pooled 문자열을 기본으로 내미니 **재설정할 때 호스트를 눈으로 확인할 것.**

```prisma
// DB 레벨 외래키 + ON DELETE CASCADE (마이그레이션 20260803011022_add_user_foreign_keys)
// 옛 relationMode="prisma"(앱 레벨 관계)는 제거됨 — cascade를 DB가 보장한다

// better-auth core
model User {
  id, name, email?(@unique), emailVerified, image?, createdAt, updatedAt,
  isAnonymous?  // 익명 유저 식별 (TTL 정리 조건)
  description?  // 공개 프로필 bio (A안: 앱 공개-프로필 필드를 User에)
  sessions Session[]  accounts Account[]  videos Video[]  likes Like[]  bookmarks Bookmark[]
}
model Session {
  id, expiresAt, token(@unique), createdAt, updatedAt,  // updatedAt = TTL 비활성 판정 기준
  ipAddress?, userAgent?,  // better-auth 기본 스키마. ipAddress는 항상 빈 문자열 '' — null 아님(아래 「IP 미수집」)
  userId  @@index([userId])
}
model Account { ... }       // better-auth
model Verification { ... }  // better-auth

// app model
model Video {
  id        Int      @id @default(autoincrement())
  youtubeId String?            // canonical 11자, nullable (옛 행 때문)
  name      String
  createAt  DateTime @default(now())   // ⚠ 스키마·타입 모두 createAt (오타 아님, 일치)
  updatedAt DateTime @updatedAt @default(now())  // sitemap의 lastModified
  startAt   Int
  endAt     Int
  videoUrl  String
  userId    String
  isPublic  Boolean  @default(false)   // opt-in 공개
  likeCount Int      @default(0)       // 정렬용 캐시. 진실의 출처는 Like 행
  duration  Int?                       // 원본 영상 전체 길이(초). 아래 「원본 길이 제약」
  user      User @relation(..., onDelete: Cascade)
  likes     Like[]
  bookmarks Bookmark[]
  @@index([userId]) @@index([isPublic]) @@index([youtubeId])
}

model Like {
  id       Int      @id @default(autoincrement())
  videoId  Int      // 클립이 사라지면 표도 의미가 없다 → Cascade
  userId   String?  // 유저가 사라져도 표는 남는다 → SetNull ("고아 표")
  createAt DateTime @default(now())
  @@unique([videoId, userId]) @@index([userId])
}

model Bookmark {
  id       Int      @id @default(autoincrement())
  videoId  Int      // Cascade
  userId   String   // ⚠ Like와 달리 non-null + Cascade — 담은 사람이 사라지면 담기도 사라진다
  createAt DateTime @default(now())
  @@unique([videoId, userId]) @@index([userId])
}
```

> **`Like.user`만 `SetNull`이다** — 저장소의 다른 모든 관계는 `Cascade`. 집계 신호가 유저 소멸과 무관해야 하기 때문이다: TTL 크론이 익명 계정을 지울 때 표까지 사라지면 `likeCount`가 위로 어긋나고 `COUNT(likes)` 재계산으로도 복구할 수 없다. Postgres 유니크 인덱스는 NULL을 서로 다르게 보므로 고아 행이 여럿 생겨도 `@@unique([videoId, userId])`의 dedup과 공존한다.
>
> ⚠️ **`SetNull`이 옳은 건 크론 삭제뿐이다.** 계정이 **사라지는** 경우엔 표만 남기는 게 맞지만, 사람이 **남아 있는** 경우 — 익명→구글 **승격** — 에 같은 동작이 걸리면 그 사람의 표가 통째로 고아가 된다. 취소도 못 하고, 다시 눌러서 중복 계상된다. 그래서 승격은 `SetNull`에 맡기지 않고 `onLinkAccount`가 **명시적으로 이관**한다(아래 「승격은 이관이다」). 2026-08-13에 이 갈래가 빠져 있던 것을 고쳤다.
>
> ⚠️ **`videoId`는 required라 절대 `SetNull`을 걸면 안 된다** — Prisma가 이걸 **에러가 아니라 경고로만** 처리해 마이그레이션이 그대로 생성된다(`prisma validate`가 경고와 `valid 🚀`를 함께 출력). 걸리면 클립 삭제가 NOT NULL 제약에 부딪혀 실패한다. 실제로 한 번 밟았다(`done.md` 좋아요).
>
> **관계명 일괄 복수화(2026-08-14)**: `video`→`videos`, `like`→`likes`. ⚠️ 이때 **`include`·`where`의 없는 키는 유효한 키와 함께 있으면 `tsc`가 안 잡는다**는 걸 실측했다 — `rules.md` R19 ①.
>
> **`Video.videoId` → `youtubeId` 개명(2026-08-07)**: 유튜브 영상 식별자인데 FK처럼 읽혀 `Like.videoId`(진짜 FK)와 의미가 충돌했다.

> **좋아요와 북마크는 반대 방향이다**(판정 2026-09-03) — 두 모델의 차이는 취향이 아니라 **개념 차이**다. 근거 행은 이미 이 문서 여기저기에 있었는데 **묶어서 「다른 개념」이라고 말한 자리가 없어서**, 화면에서 「이 둘을 나란히 놓을까」가 반복해 올라왔다. 답은 매번 스키마에 있다.
>
> | | 좋아요 | 북마크 |
> |---|---|---|
> | 향하는 곳 | **클립** — `likeCount`가 `Video`의 컬럼이다 | **나** — 내 목록에만 있다 |
> | 내가 사라지면 | **표는 남는다**(`SetNull`, 고아 표) | **같이 사라진다**(`Cascade`) |
> | 남이 보는가 | **본다** — 비로그인에게도 숫자가 뜬다 | 아무도 못 본다 |
> | 시간 성질 | 순간의 반응 | 시간을 전제한 보관 |
> | 목록의 지위 | `Like` 행의 **역인덱스**(부산물) | **이것 자체가 기능** |
>
> **좋아요는 나에게서 클립으로 나가고, 북마크는 클립에서 나로 들어온다.** `Like.user`만 `SetNull`인 게 그 증거다 — 좋아요는 내 것이 아니라 **클립의 것**이라 나보다 오래 산다. 시간 성질은 위 「인증·세션 전략」이 TTL을 정하며 이미 말했고(「좋아요는 순간의 반응이라 짧아도 되지만 북마크는 다르다」), 아래 「API 명세」의 `/api/video/liked`에 `likes` 조인이 없는 것도 같은 뿌리다. 공개 여부는 `features/video/components/clip-actions.tsx`가 좋아요 숫자만 비로그인에게 렌더하는 데서 보인다.
>
> ⚠️ **그런데 다른 축에선 둘이 한 편이다** — 소유로 보면 둘 다 「남의 클립인데 내 화면에 모인 것」이라 「내 클립」의 반대편에 **함께 선다**. **두 축은 직교하므로 둘 다 참이다.** 그래서 「보관함」이라는 상위어는 성립하되(소유 축) **탭 레일로 나란히 놓으면 거짓말이 된다**(행위 축) — 레일은 「같은 것의 다른 절단면」이라고 말하는 장치다. 이 판정이 실제로 `/me` 구조를 정한 경위는 `done.md` 「GNB·탐색 IA + `/me` 구조」(2026-09-07 종료).

> **범위 제약**: 플레이리스트/비유튜브 = 범위 외. `youtubeId`는 nullable 유지(옛 행 때문)이나, **2026-08-03부터 저장 시 능동 거부**한다 — `VideoRequestSchema.videoUrl`의 `extractYoutubeId(url) !== null` refine 한 곳에서 서버·클라가 함께 막힌다. 옛 「능동 차단 안 함」(2026-06-24) 결정은 폐기됐다: 플레이리스트는 재생은 되지만 `startAt~endAt`이 어느 영상에든 붙어 **재현 불가능한 클립**이 된다(경위 `done.md`).

> **원본 길이 제약**(`duration`, 2026-09-01): 계측 주석(「55분 29초에서 30초」)의 **분모**다.
>
> **값의 출처는 Data API가 아니라 플레이어다.** `react-player` 3의 내부가 `youtube-video-element`라 `el.duration`이 그대로 나오고, `player.tsx`의 250ms 폴링이 **이미 읽어 홈 편집기 스토어(`fullLeng`)에 넣고 있었다** — 저장 페이로드에 안 실었을 뿐이다. 그래서 키·쿼터·서버 호출 없이 닫혔다. ⚠️ **읽는 시점이 생성 시점 한 번**이라, 「렌더 시점에 플레이어를 읽는다」(기각, `plan.md`)와는 다른 것이다 — 표시는 DB 값으로 하므로 카드·서버 렌더·OG가 다 산다.
>
> 🔴 **라이브 스트림의 `duration`은 영상 길이가 아니다** — **방송 시작 이후 경과 시간**이라 계속 자란다. 그리고 **`Infinity`가 아니라 유한한 값**이라 `Number.isFinite`로 안 걸러진다: 실측 **1,014,193초(281시간 43분)**가 그대로 저장돼 공개 상태로 `/explore`에 들어갔다. 같은 행에서 `endAt`(58,837초)과 **17배** 차이가 났는데 둘 다 같은 「플레이어의 duration」에서 나온 값이다 — **이 수가 고정된 성질이 아니라는 증거**고, 「원본 전체 길이」라는 개념이 라이브엔 없다는 뜻이다.
>
> **그래서 정합성 검사가 아니라 상한으로 막는다** — `endAt <= duration` 류로는 못 잡는다(두 값 다 틀렸는데 서로 모순은 아니다). 상한은 `lib/youtube.ts`의 **`YOUTUBE_MAX_UPLOAD_SEC`(12시간)**이고 매직넘버가 아니라 **유튜브 업로드 한도**다. 상한 하나가 `Infinity`까지 덮어 `Number.isFinite`가 필요 없어졌다. ⚠️ **12시간 미만 라이브는 통과한다** — 정확한 판별엔 Data API의 `liveBroadcastContent`가 필요하고, **그게 이 프로젝트에서 Data API를 부를 유일한 이유다.**
>
> **요청은 `optional`, 응답은 `nullable`** — 의도된 비대칭이다. 「값 없음」의 표현이 방향마다 다르다: 쓰기는 **키 삭제**(JSON이 `undefined` 키를 떨군다), 읽기는 **컬럼 NULL**(Prisma가 키를 채워 준다). 요청을 `nullable`로 두면 `duration`이 `null`인 옛 행에서 `PublicClipSchema.parse`가 던져 **500**이 난다. `test/video-schema.test.ts`가 이 비대칭을 잠근다.
>
> **못 믿을 값은 거부가 아니라 생략한다** — 원본 길이는 부가 정보고 클립이 본질이라 **저장이 이것 때문에 막히면 안 된다.** 클라이언트가 키를 안 만들고 DB엔 `null`이 남으며, 그 클립엔 주석이 안 붙을 뿐이다. 상태 판정은 `scripts/duration-check.ts`(읽기 전용) — ⚠️ 프로덕션 Neon을 읽으므로 `pnpm check`엔 안 넣는다.

---

## API 명세

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET/POST | `/api/auth/[...all]` | better-auth 핸들러 (세션·로그인·로그아웃) |
| DELETE | `/api/auth/clean` | 유저 DB 삭제 (Video cascade) — 탈퇴 |
| GET | `/api/video` | 내 클립 목록 (커서 페이지네이션·`id:desc`) |
| POST | `/api/video` | 클립 저장 (`extractYoutubeId`로 `youtubeId` 채움) |
| GET | `/api/video/[id]` | 공개 클립 단건 (`isPublic:true`만, 아니면 404). `user{id,name}` + `isLiked` + `isBookmarked` 동봉 — 상세 캐시(`useClipDetail`)의 정본. `isBookmarked`는 **상세에만** 실린다(목록은 만들지 않는다 — `features/video/types/video.ts` 「공용 타입이 못 지킬 약속」) |
| PATCH | `/api/video/[id]` | `isPublic` 토글 (인증 + 소유권) |
| PATCH | `/api/video/[id]/like` | 좋아요 토글 (인증). **멱등** — `createMany(skipDuplicates)`/`deleteMany`로 행이 실제 움직인 경우에만 `likeCount` 증감. 응답의 카운터는 **행을 움직인 뒤에** 읽는다(가드 조회는 존재 확인만 — 시작 시점 값을 실으면 그 사이 남이 누른 좋아요를 모른 채 나간다). ⚠️ 클라이언트는 응답을 **서버 확정값으로 믿고 낙관적 값을 덮으므로**, 낡은 카운터를 실으면 화면의 수가 **오히려 뒤로 간다**(2026-08-13 보수). **자기 클립도 누를 수 있다**(2026-08-13 금지 해제, 경위 `done.md`). 남은 제약은 `isPublic: true` 하나 — 비공개 클립은 404 |
| DELETE | `/api/video/[id]` | 클립 삭제 (인증 + 소유권) |
| PATCH | `/api/video/[id]/bookmark` | 북마크 토글 (인증). 좋아요와 같은 **멱등** 형태(`createMany(skipDuplicates)`/`deleteMany`)지만 **카운터가 없어 트랜잭션이 필요 없다** — 응답은 `result: true` 하나. 가드는 `isPublic: true` |
| GET | `/api/video/public` | 공개 목록 (커서 페이지네이션·최신순, `?curatorId=`·`?title=` 필터, `user{id,name}`·`isLiked` 동봉) |
| GET | `/api/video/bookmarked` | 내가 담은 클립 = 북마크 (인증, 담은 역순, 커서 페이지네이션). `video.isPublic:true`로 걸러 **볼 수 없는 항목이 목록에 안 남는다** |
| GET | `/api/video/liked` | 내가 좋아한 클립 (인증, 누른 역순, 커서 페이지네이션). 위와 같은 `isPublic` 필터. ⚠️ **`likes` 조인이 없다** — 모든 행이 정의상 내 좋아요라 `isLiked`가 상수 `true`다. 북마크 쪽과 달리 조인할 이유가 없으니 대칭이 깨진 게 아니다 |
| GET | `/api/cron/cleanup` | TTL 정리 (Bearer `CRON_SECRET`, 30일 비활성·공개 없는 익명 계정. `isAuthorizedCron`으로 fail-closed) |

> **커서 규약은 `lib/pagination.ts` 한 곳**(2026-08-24) — 목록 라우트 넷이 `readCursor`·`paginate`·`cursorArgs`를 공유한다. ⚠️ `readCursor`는 **null 컷이 `Number()`보다 먼저**여야 한다 — `Number(null)`도 `Number("")`도 `0`이라 파라미터 부재가 커서 0으로 읽힌다.

> **프로필엔 API가 없다**(2026-07-31 `/api/curator/[id]` 삭제). `/curator/[id]`는 서버 컴포넌트가 Prisma를 직접 조회하는 유일한 읽기 경로다 — `_count`(클립 수)가 필요한데 API 응답엔 없어 형태가 갈렸기 때문. 프로필 데이터가 또 필요해지면 API를 되살리지 말고 서버 조회를 재사용할 것.

> **응답 봉투**: 성공은 `ApiResponse<T> = { result: T; meta?: { nextCursor } }`, 에러는 봉투 밖 HTTP status + `{ message }`(`ApiError`). 예외는 `cron/cleanup`(내부 RPC)·better-auth catch-all. `done.md` 「판별 유니온 기각」.

> **`like` 배열은 경계에서 `isLiked`로 접는다** — 내부 PK를 밖으로 흘리지 않고, 클라이언트는 뒤집을 수 있는 boolean만 받는다(낙관적 갱신이 이걸 요구한다). ⚠️ **비로그인이면 조인을 건너뛰어 관계가 통째로 없다** → 옵셔널 접근(`like?.length`)이 필수다. 빼먹으면 해당 목록 전체가 500이 된다.
>
> ⚠️ **`like` 조인은 `include` 최상단에 온다**(관계가 `Video`에 달려 있다). `user` 인자 안에 넣으면 Prisma가 알 수 없는 인자로 판정해 던지는데, **타입 검사는 이걸 못 잡는다**(프로브로 확인 — 없는 키를 넣어도 `tsc` exit 0). `like: false`인 비로그인 분기에서도 키 자체를 검증하므로 모든 방문자가 500이다.

> **`/explore` 필터는 `where`만 건드린다**(2026-08-05). 페이지네이션이 `orderBy:{id:desc}` + `cursor:{id}`라 **정렬 기준을 바꾸면 커서가 깨진다** — 복합 커서 재설계나 offset 전환이 선행이다. 게다가 길이순은 `endAt-startAt`이 계산값이라 Prisma `where`에서 비교가 안 된다(컬럼 추가 = 마이그레이션). 인기순은 `Video.likeCount`가 생겨(2026-08-07) 컬럼 문제는 풀렸으나 **커서가 여전히 막는다** — 정렬 키가 non-unique(0 동률 다수)라 복합 키셋 `(likeCount, id)`가 필요한데 Prisma `cursor`는 유니크 필드만 받는다. 그래서 정렬은 범위 밖으로 뒀다.
> 필터 이름은 **URL·zod 스키마·API 파라미터 3곳이 `curatorId`로 통일**돼 있고, DB 컬럼명 `Video.userId`로의 매핑은 라우트 경계에서 한 번만 일어난다. 컬럼까지 바꾸면 마이그레이션이라 하지 않았다.

### React Query 훅

`videoKeys`(`features/video/api/video.keys.ts`) 키 팩토리 + axios 전송 계층(모듈 비공개). 큐레이터 훅·키팩토리는 없다(위 「프로필엔 API가 없다」).

> **분할 축 — 키 팩토리 하나 = 캐시 하나 = 파일 하나**(2026-08-21). `videoKeys`에 팩토리가 하나 늘면 `api/` 아래 파일이 하나 는다(`all`은 접두어의 뿌리라 파일이 없다). ⚠️ **파라미터로 갈리는 키는 같은 캐시 계열이다** — `publicList(query)`는 필터마다 키가 갈리지만 파일은 하나다. 근거는 **낙관적 갱신의 정합성 단위가 캐시**라는 것 — 「같은 클립이 `list`·`publicList`·`detail`에 동시에 들어 있다」는 불변식은 훅이 아니라 캐시에 붙은 성질이다.
>
> 새 훅의 자리는 셋으로 판정한다 — ① `setQueryData`로 **고치는** 캐시의 파일로 간다 ② `invalidateQueries`만 하는 캐시는 **소유가 아니다**(키만 쓰고 값을 안 만진다 — `useToggleBookmark`가 `bookmarked`를 무효화하면서도 상세 파일에 사는 이유) ③ 낙관 갱신을 **두 캐시에** 하면 그때만 규칙이 답을 안 주고 소비자가 어디인지로 정한다. ③은 지금 `useToggleLike` 하나뿐이고 **셋이 되면 축을 다시 본다.**
>
> **위반 신호**: 어떤 파일이 **자기 소유가 아닌 키로** `setQueryData`/`setQueriesData`를 부른다(`grep -rn "setQuer\(y\|ies\)Data" features/video/api/`). 캐시 조작이 파일 밖에서 필요하면 직접 부르지 말고 **소유 파일이 `patchX` 헬퍼를 내보낸다** — `patchClipInLists`가 그 형태고 `patchClipDetail`은 밖에서 쓸 일이 없어 비공개다. **훅 축(훅 1개=파일 1개) 기각** — 「어디 넣지?」를 안 묻는 게 유일한 장점인데 대가로 캐시 규약이 흩어져 위 위반이 자연스러워진다. **배럴 파일 기각** — 임포트를 안 고치는 대신 「필요한 것만 가져간다」는 목적이 상쇄된다.

| 훅 | 종류 | 용도 |
|----|------|------|
| `useVideoClipList` | `useInfiniteQuery` | 내 클립 목록 + 「더 보기」 |
| `useUploadClip` | `useMutation` | 저장 → `list` 무효화 |
| `useRemoveClip` | `useMutation` | 삭제 → `list` 무효화 |
| `useToggleClipPublic` | `useMutation` | 공개 토글 → 낙관적 갱신 + `list` 무효화 |
| `usePublicClipList(query?)` | `useInfiniteQuery` | `/explore` 갤러리 + 큐레이터 프로필 목록. `query`는 `ExploreQuery`(`curatorId`·`title`)로, **쿼리 키이자 axios params 그대로** 쓰인다 (서버 `nextCursor:null` → RQ `undefined` 매핑). `retry:false` — 실패 시 즉시 에러 화면, 복구는 새로고침 |
| `useClipDetail(id, 서버값)` | `useQuery` | `/clip/[id]` 상세. 서버 컴포넌트가 넘긴 값은 `initialData`(=시드)일 뿐 **정본은 캐시**다 — 아래 참조 |
| `useToggleLike` | `useMutation` | 좋아요 토글 → 목록·상세 캐시를 **함께** 낙관적 갱신, 성공 시 서버 확정값으로 덮음. `liked`는 **무효화**다 — 항목이 통째로 빠지고 되살아나는 건 `±1` 보정으로 표현되는 종류가 아니다 |
| `useToggleBookmark` | `useMutation` | 북마크 토글 → `detail` 낙관적 갱신 + `bookmarked` 무효화 |
| `useBookmarkedList` | `useInfiniteQuery` | 북마크 목록 + 「더 보기」. `retry:false` |
| `useLikedList` | `useInfiniteQuery` | 좋아한 클립 목록 + 「더 보기」. `retry:false` |

> ⚠️ **훅 종류를 바꿀 때 queryKey를 그대로 두면 옛 모양 캐시를 물려받는다**(2026-08-24, 목록 넷을 `useInfiniteQuery`로 옮기며). `useQuery`가 저장한 `{result}`를 `useInfiniteQuery`가 `{pages,pageParams}`로 읽어 **조용히 빈 배열이 되고 매번 첫 페이지만 온다.** 증상이 서버 결함과 구별되지 않으니 **하드 리로드로 먼저 가른다** — `rules.md` R17.

> ⚠️ **쿼리 키에 사용자가 없다** — `videoKeys.list()`는 `["video","list"]`이고 공개 목록·상세도 마찬가지인데, 담긴 값은 사용자별이다(내 클립 전체 · `isLiked`). `staleTime: 60초`라 계정이 바뀐 직후 refetch도 안 나가므로 **이전 사용자의 데이터가 그대로 렌더된다**. 그래서 `logout`·`withdraw`가 `queryClient.clear()`로 경계를 긋는다(2026-08-13). 승격(`loginWithGoogle`)은 대상이 아니다 — 클립이 이관돼 캐시가 여전히 맞고 `callbackURL`로 페이지가 새로 뜬다. **키에 사용자를 넣는 안은 기각됐다**(2026-08-14, 북마크 착수 때 재판단 — 근거·재개 조건은 `rules.md` R13). `clear()`는 목록 개수에 대해 O(1)이라 사용자별 목록이 둘로 늘어도 경계 코드가 그대로다.

> **상세 좋아요 상태를 `useState`에 두면 안 된다** — 뒤로가기는 라우터 캐시의 **옛 RSC 페이로드**를 재사용하는데, `useState`는 마운트마다 그 props로 되감겨 방금 누른 좋아요가 사라진다. `initialData`는 캐시가 비었을 때만 쓰이므로 캐시가 이긴다. `router.refresh()`로 매번 페이로드를 다시 받는 안은 좋아요마다 RSC 왕복(세션+DB)이 붙어 기각(`done.md`).
>
> **낙관적 갱신은 `publicList` 접두어에 걸리는 캐시 전부를 함께 고친다** — 필터마다 키가 갈려 같은 클립이 여러 캐시에 동시에 들어 있다. 목록 무효화(`invalidateQueries`)는 무한스크롤로 쌓아둔 페이지를 전부 다시 받게 되므로 좋아요처럼 잦은 액션엔 쓰지 않는다.

---

## 상태 관리 (Zustand)

| 스토어 | 상태 | 액션 |
|--------|------|------|
| `useSystemStore` | `toastVisible`, `toastMsg`(ReactNode) | `showToast(msg)`, `hideToast()`, `reset()` |
| `useVideoStore` | `videoId?`, `videoUrl`, `title`, `currentMin`, `currentMax`, `fullLeng` | 각 setter + `reset()` |

> `useVideoStore`가 영상 상태 단일 진실 공급원. `Player`는 store 미참조(순수 UI, props만). Toast는 `showToast`로 전역 호출(D0) → `GlobalToast`가 `layout.tsx`에 1회 마운트.
> mute는 **controlled prop 유지** — `controls` off라 우리 버튼 외에 mute를 바꿀 경로가 없어 desync가 불가능하다(YAGNI). 플레이어 계열 작업 시 주의.
> ⚠️ **이름은 반드시 `use` 접두사**(파일명은 `stores/systemStore.ts` 그대로). React Compiler·린트가 이름으로 훅을 판별하므로 어기면 조용히 깨진다 — R3.
> 구독은 컴포넌트에서 훅으로, 이벤트 핸들러·인터셉터 등 렌더 밖에서는 `useSystemStore.getState()`로. 후자는 훅이 아니라 구독도 안 걸린다.

---

## 스타일 시스템

shadcn 3계층 구조를 준수한다.

```
globals.css :root { --primary: ... }                ← 1단계: CSS 변수 (유일한 색 정의 위치)
@theme inline { --color-primary: var(--primary) }    ← Tailwind 브리지
Tailwind class: bg-primary / text-primary            ← 2단계: 시맨틱 클래스
shadcn variant: <Button variant="default">           ← 3단계: 컴포넌트 변형
```

> **값의 정본은 루트 `design.md`다**(2026-08-26) — 팔레트·타이포·스페이싱·모션·금지는 **여기 두지 않는다.**
> 요약이라도 두면 두 벌이 되고 **두 벌은 갈라진다**: 이 자리에 「중립 쿨톤 휴 255 · 카드 화이트 · 레드 액센트 · `--radius` 1rem」이 넉 줄 있었고 08-26 전환으로 **넷 다 죽은 값**이 됐다. research가 갖는 건 아래 **파생 불가능한 것**뿐이다 — 다크 지뢰 · 배선 결함 · 예외 · 파괴적 UI 규약.

색 변경은 반드시 1단계(`:root` CSS 변수)에서만. 하드코딩 hex·비시스템 Tailwind 클래스 금지.

✅ **`--footer`/`--footer-foreground`는 없어졌다**(실측 2026-08-31) — `globals.css`에 0건이고 `footer.tsx`는 `bg-card`/`text-card-foreground`를 쓴다. 예정돼 있던 이관이 끝난 것이라 이 줄도 닫는다.

### 다크 — 없다. 다만 지우면 안 되는 줄이 하나 있다

라이트 단일이고 **`.dark` 블록 33줄은 삭제됐다**(2026-08-26). 도달 경로가 0곳이었다 — 테마 프로바이더도, `html`에 `dark`를 붙이는 코드도 없었다. 다크 도입 자체가 기각됐고(`done.md`), 색이 전부 의미 토큰을 지나므로 **나중에 붙이는 건 블록 하나 추가지 리팩터가 아니다.**

⚠️ **`@custom-variant dark (&:is(.dark *))` 줄은 지우면 안 된다.** 지우면 Tailwind 기본 dark 변형(`prefers-color-scheme`)이 살아난다.

**근거가 바뀌었다**(실측 2026-08-31) — 여기 오래 「`components/ui/*`에 `dark:` 24개가 남았고 걷는 게 예정된 작업」이라 적혀 있었는데 **지금 `dark:`는 0개다**(2026-08-26에 23개를 걷었다). 그래서 이 줄은 **남은 24개를 막는 마개가 아니라, 앞으로 누가 쓸 `dark:`가 OS 다크 사용자에게만 조용히 켜지는 걸 막는 예방 장치**다. 지울 이유가 없으므로 결론은 그대로이나 **이유가 다르다.** 정본은 `app/globals.css:5` 주석이고 그쪽이 내내 맞게 적혀 있었다 — **파생 가능한 수치를 문서에 복사해 둔 대가다**(AGENTS.md 「문서 규칙」).

### 서체 배선 — 지금 별칭은 하나뿐이고, 그건 무효가 아니라 잉여다

Pretendard 자가호스팅(`next/font/local`, variable woff2 `app/fonts/`) **하나뿐**이다. 한·영 단일 패밀리라 위계는 weight로 준다. `@theme inline`의 서체 별칭 현황(실측 2026-08-31):

| 별칭 | 상태 |
|---|---|
| `--font-sans: var(--font-sans)` | **정상.** 자기참조지만 `app/layout.tsx`의 `localFont({ variable })`가 정의처다 |
| `--font-heading: var(--font-sans)` | **잉여.** 값이 나오지만 `font-sans`와 구별이 안 된다. 사용처 **0곳** |
| ~~`--font-mono: var(--font-mono)`~~ | **삭제됨**(2026-08-26). 정의처 없는 자기참조였다 |

⚠️ **판정 기준은 「자기참조」가 아니라 「정의처 없음」이다.** 위 첫 두 행이 그 차이다 — 같은 모양인데 하나는 정상이고 하나는 잉여이며, 무효였던 건 정의처가 없던 셋째뿐이었다. **「자기참조를 실패로」 짰으면 검사가 첫 줄부터 오탐이었다.** `scripts/design-check.mjs`의 `checkDeadAlias`가 이 기준으로 돈다 — 경위는 `rules.md` **R21**.

✅ **`--font-mono` 삭제로 `code`·`pre`·`kbd`가 살아났다.** 그 순환이 Tailwind preflight의 `--default-mono-font-family`를 지나 셋을 함께 죽이고 있었고, 변수가 *정의는* 돼 있어서 `var(…, ui-monospace…)` 폴백조차 안 걸렸다. 지우자 기본 스택이 복구됐다. **`design.md`의 「mono = 시간·계측 전용」은 이제 실행 가능하다** — 다만 나오는 건 OS 기본 monospace이고 전용 서체는 아직 안 골랐다.

### 파괴적 액션 — 신호는 색이 아니라 배치·문구·확인이다

⚠️ **복구 경로가 구조적으로 없다** — `schema.prisma`가 전부 `onDelete: Cascade`이고 `deletedAt` 같은 soft-delete 컬럼이 없다. 휴지통을 두는 결정도 한 적이 없다. **이게 아래 규약의 근거이고, 「확인 모달이 아니라 낙관적 갱신 + 되돌리기」라는 `design.md` 기본 규칙의 전제를 깨는 자리다.**

- **클립 삭제 = 확인 다이얼로그**(2026-08-26). 그전까지 휴지통 아이콘 한 번에 바로 지워졌다. 문구는 `isPublic`으로 가른다 — `/clip/[id]`가 `isPublic:true`로 필터해 비공개 클립은 이미 404라 **「공유 링크가 끊긴다」는 공개일 때만 참**이다
- ⚠️ **닫기는 `AlertDialogAction`이 진다.** `useRemoveClip`이 낙관적 갱신이 아니라 `onSuccess` invalidate라, 맨 `Button`으로 두면 **삭제가 실패했을 때 창이 열린 채 남는다**
- **탈퇴**는 `/me` 맨 끝 + 결과를 명시하는 문구(B-0)

> ⚠️ **앵커가 레드로 돌아오며 이 자리를 다시 봤다**(2026-08-27). 옛 결함은 「`--primary`와 `--destructive`가 **명도 동일**(둘 다 0.577)·색상 1.3°차라 눈으로 구분 불가」였다. 페트롤 전환으로 한 번 사라졌다가, 레드 복귀로 **다시 겹칠 뻔했다.**
> **이번엔 명도로 갈랐다** — primary `0.55` / destructive `0.38`, 명도차 0.17에 둘 사이 대비 **1.97:1**이다. 색상 계열은 둘 다 레드로 두되(「삭제 = 빨강」 관용 유지) 무게가 다르다.
> ⚠️ **그래도 규약은 유지한다** — 파괴적 UI를 새로 만들 때 `variant="destructive"`만 붙이고 「표시했다」고 여기지 말 것. **근거가 「색이 안 갈린다」에서 「복구 경로가 없다」로 바뀌었을 뿐**이고, 후자가 더 근본이다.

**예외 3곳** — 토큰을 받을 수 없거나 **받으면 안 되는** 지점이다. 앞의 둘은 캐스케이드 밖이라 못 받고, 마지막 1곳은 외부 브랜드 규격이 지배해 안 받는다.

| 위치 | 이유 | 팔레트를 바꾸면 |
|---|---|---|
| `components/curator-avatar.tsx` | 시드 해시로 만든 *생성된 정체성 색* — 애초에 테마 토큰이 아님 | **안 고침**(HSL 계산값). 그 위의 `text-white`도 그대로 — 토큰으로 바꾸면 테마를 따라가는 *척*하게 된다 |
| `app/opengraph-image.tsx` | Satori가 CSS 변수·Tailwind를 해석 못 함 | **함께 고친다** — sRGB 환산을 손으로 동기화한다(2026-08-26 전환에서 6개 값 갱신) |
| `components/googleButton.tsx` | 구글 브랜딩 가이드가 표면·테두리·본문색·로고를 **정확한 브랜드 값**으로 못박는다 | **안 고침.** 고치면 가이드 위반이다 |

> **팔레트 변경과 함께 고쳐야 하는 건 `opengraph-image.tsx` 하나뿐이다.**
> `googleButton.tsx`는 방향이 반대인 예외다 — 다른 둘은 "토큰을 못 받아서" 하드코딩이지만, 이건 **토큰을 받으면 가이드 위반**이다. 그래서 shadcn `Button`의 variant로 만들지 않고 별도 컴포넌트로 뺐다.
> **가이드 실측(2026-08-06, [공식 문서](https://developers.google.com/identity/branding-guidelines))** — 테마는 3종이고 **stroke가 테마에 묶여 있다**: light(`#FFFFFF`/stroke `#747775` 1px inside/`#1F1F1F`) · dark(`#131314`/`#8E918F`/`#E3E3E3`) · **neutral(`#F2F2F2`/stroke 없음/`#1F1F1F`)**. 테두리를 없애려면 neutral로 통째로 바꿔야 하고, light에서 stroke만 빼는 건 위반이다. 우리는 light를 쓴다(페이지 배경이 밝은 중립색이라 `#F2F2F2`는 묻힌다).
> **강제되는 것 / 아닌 것**: 색·stroke·로고·패딩(웹 기준 로고 앞 12px, 로고~텍스트 10px)은 스펙값이다. **높이와 로고 크기는 강제되지 않는다** — "종횡비 유지 하에 스케일 조정"만 요구하므로 `h-10`·18px은 우리가 GNB 형제 버튼에 맞춰 고른 값이다. 라운드도 사각형·pill 둘 다 제공된다.
> **의도적 이탈 1건**: 가이드 지정 서체 `Google Sans Medium`(14/20) 대신 앱 서체(Pretendard)를 쓴다. 버튼 하나 때문에 웹폰트를 추가하는 비용이 이득보다 크고, 브랜딩 가이드 준수는 brand verification **심사 요건**이라 심사를 받지 않는 현재는 강제되지 않는다. 심사를 받기로 하면 이 항목부터 재검토.
> **문구 제약**: 버튼 텍스트는 가이드 허용값("Google 계정으로 로그인/계속하기/가입하기")만 쓴다. "연결하기" 같은 임의 문구는 위반이므로 맥락은 주변 텍스트로 전달한다.

> ✅ **`slider.tsx`가 예외에서 빠졌다**(2026-08-26). `react-range`의 `getTrackBackground()`는 **색을 파싱하지 않고 `linear-gradient(...)` 문자열에 보간만 한다** — 「`var(--primary)`를 그대로 넣으면 예외 자체가 사라질 가능성」이라고 미검증 가설로 적어뒀던 것이 **확정됐다.** 트랙 3색과 thumb 그림자(`color-mix`)까지 토큰으로 갔고, 그전까지 트랙은 `--primary`와 미세하게 다른 빨강(`#e60023` vs `#e6001b`)·회색을 쓰고 있었다.
>
> ⚠️ **`plan.md` 「불변 제약」의 「하드코딩 hex 금지 — 예외 4곳」도 3곳으로 읽어야 한다.**

### 검사 — `scripts/design-check.mjs`가 지키는 것 (2026-08-26)

훅(`Stop`·`PostToolUse`)이 돌린다. `--post-edit`는 **편집한 파일 하나만**, `--stop`은 전체를 본다. 위반은 stderr + exit 2(R12).

| | 검사 | 예외 |
|---|---|---|
| A | `transition-all` · `font-heading` 금지(`.tsx`만) | — |
| B | `@theme inline` 별칭 중 **자기참조 + 정의처 없음** | 정의처는 둘: `:root` 선언 · `layout.tsx`의 `variable` |
| C1 | `design.md` Exports ↔ `:root` oklch | 값은 **숫자로** 비교 |
| C2 | `design.md` 표의 oklch ↔ 같은 행 hex | hex가 `—`인 행은 제외 |
| D | 색 리터럴(Tailwind 팔레트 · hex · rgb/hsl) | 위 「예외 3곳」 |

**⚠️ 검사가 *안* 보는 것** — 「스탬프 누락」(`design.md` § 준수 검사엔 적혀 있다) · `dark:` 금지 · `.css`의 `transition-all`. 셋 다 **지금 0건이라 넣으면 R15**에 걸린다(반증 실행이 딸린다).

**⚠️ 밟은 함정 넷** — 전부 실측이고 재발한다.

- **A를 `.css`까지 넓히면 오탐** — `globals.css` 주석이 `font-heading`을 *설명*하느라 언급한다
- **C1을 문자열로 비교하면 오탐** — 프리티어가 후행 0을 깎는다(`0.940`→`0.94`)
- **`globSync`(Node 22)는 stderr에 ExperimentalWarning** — 훅이 stderr를 모델에게 되돌리므로 경고가 위반 목록에 섞인다. `readdirSync`를 쓴다
- **`@utility`와 Tailwind 유틸은 특정성이 같아 「소스 순서」가 판정** — `.display`가 `.text-xl`보다 뒤에 나와서 `line-height: 1.1`이 이긴다. 순서가 반대였으면 조용히 죽었다

**`@custom-variant dark (&:is(.dark *))`의 역할이 바뀌었다** — `dark:` 23개를 걷어 0개가 됐으므로 「잔여를 끄는 뚜껑」이 아니라 **「앞으로 누가 쓰는 `dark:`를 막는 뚜껑」**이다. 지우면 `prefers-color-scheme`가 살아난다.

**스탬프** — `/* design.md 준수 · 패밀리: <도구·관리|문서|발견> */`. **11곳**(도구·관리 5 · 문서 2 · 발견 3 + `app/me/page.tsx`). `app/layout.tsx`는 **루트 셸이라 패밀리가 하나로 안 정해져 제외**했다.

> **GNB 가로 예산**(실측 2026-09-04, 헤드리스 375×812 · 로그인 전). `nav`는 `px-4`라 375px에서 **가용 343px**다.
>
> ✅ **넘침은 2026-09-08에 해소됐다** — **`md`(768px)** 미만에서 좌측 「둘러보기」와 우측 전체를 시트로 접는다. 375px·320px 모두 **오버플로 0**이고 보이는 건 `Wordmark`(155px)와 메뉴 버튼(44px)뿐이다. **아래 값들은 그 결정을 낳은 근거이고, 항목을 다시 GNB에 세우려 할 때 예산이 얼마인지 말해주므로 남긴다.**
>
> 🔴 **전환 폭이 `sm`(640)이 아닌 이유 — 640은 여유가 0px이다**(실측 2026-09-08).
>
> | 상태 | 필요 폭 | 768에서 여유 |
> |---|---|---|
> | 비로그인 | 좌측 236 + **우측 372** + 패딩 32 = **640** | 128px |
> | 로그인 · **닉네임 20자**(`MAX`) | 좌측 236 + **트리거 351** + 패딩 32 = **619** | 149px |
>
> **지배 변수는 비로그인이다** — 20자 닉네임 트리거(351px)가 로그아웃 우측(372px)보다 **작다.** 즉 **닉네임이 아무리 길어도 640이 필요 폭의 상한**이고, 640의 여유 0은 로그인 상태가 아니라 **비로그인 CTA 둘**이 만든 것이다. 경계는 정확하다 — 768=데스크톱, 767=시트.
>
> ⚠️ **09-04의 「우측 301px」은 버튼 폭을 더한 값이고 372px은 컨테이너 실측이다.** 뒤엣것이 맞다.
>
> ⚠️ **`Wordmark` 155px는 그대로다** — 좁은 폭에서 이름을 떼는 안(`design.md` 소관)은 **안 샀고 안 필요해졌다.** 시트가 우측을 통째로 걷어 예산이 남기 때문이다.
>
> | 항목 | 폭 |
> |---|---|
> | **`Wordmark` (size="sm")** | **155px** |
> | 둘러보기 | 77px |
> | 내 클립 | 67px |
> | 북마크 / 보관함 | 63px |
> | 항목 사이 `gap` | 4px |
>
> **`Wordmark` 혼자 좌측 예산의 51%다** — 「내 클립」+「북마크」를 합쳐도(130px) 이것보다 작다. 그래서 **항목 수는 이 결함의 지배 변수가 아니고**, 조합을 어떻게 골라도 375px에 안 들어간다. 처방은 반응형이었고 **2026-09-08에 시트로 닫혔다** → `done.md` 「모바일 GNB」.
>
> ✅ **실증됐다**(재실측 2026-09-04) — 좌측 항목을 **최소(`Wordmark`·둘러보기 = 236px)까지 줄였는데도** `scrollWidth`가 **553px**다. 621 → 553으로 68px밖에 안 내려갔고 **178px가 남는다.** 비로그인 우측(「회원가입 없이 자동 로그인」+`GoogleButton`)이 **301px**이라, 좌측에 남는 예산이 **42px**뿐이다 — 접기 버튼 하나(≈36px)도 `Wordmark`와 같이는 못 선다.
>
> ✅ **로그인 상태도 쟀다**(2026-09-07). 익명 계정을 만들어 재고 **「나가기」로 그 계정을 지워 정리**했다 — 검증 대상이 계정 삭제라 **확인이 곧 정리**였고, 잔여물이 0이라 R18을 안 건드린다(DB 실측: 잔여 0건).
>
> | 뷰포트 375px · 로그인 | 폭 |
> |---|---|
> | 좌측(`Wordmark`·둘러보기) | 236px |
> | **아바타 트리거**(아바타 + `Anonymous 4686` + chevron) | **204px** |
> | 좌우 `px-4` | 32px |
> | **합** | **472px** — 가용 343px 대비 **129px 초과** |
>
> 🔴 **추정이 74px 틀렸다** — 트리거를 「≈130px」로 잡아 「398px, 20px 남짓 초과」로 적어뒀는데 실측은 **204px**다. 화면에서 **닉네임이 실제로 잘린다**(우변이 457px로 뷰포트 밖). ⚠️ **그래서 「비로그인과 자릿수가 다르니 두 상태를 따로 판정한다」는 근거가 무너졌다** — 129px와 178px는 같은 자릿수다.
>
> ⚠️ **닉네임이 폭을 정하는 건 우측만이다** — 좌측 라벨은 상수다. 위 「GNB 레이아웃 시프트」가 「클라이언트에선 원리적으로 못 잡는다」고 한 건 우측의 성질이고, 좌측엔 안 걸린다. **`Anonymous NNNN`은 익명 기본 닉네임이라 대표값**이지만(`generateName`), 긴 닉네임을 쓰면 초과가 더 늘어난다.

---

## 잔여 이슈 / 백로그

| 위치 | 내용 |
|------|------|
| ESLint | 9→10 보류: `eslint-plugin-react`(전이 의존)가 eslint 10 비호환(`context.getFilename` 제거) |
| 배포 | `BETTER_AUTH_SECRET` 미설정 시 재시작마다 세션 무효화 / `CRON_SECRET` 필요 |
| cron 검증 | Hobby 플랜은 로그 보존이 짧아 **지난 실행 이력을 못 본다.** 판정은 프로덕션에 **정상 시크릿으로 직접 호출**이 가장 확실하다(cron이 매일 하는 일이라 추가 위험 없음). ⚠️ 확인용으로 `Bearer undefined`를 보내지 말 것 — 뚫려 있으면 그 호출 자체가 계정·클립을 cascade 삭제한다 |
| 스피너가 셋 | `CustomSpinner`(2026-08-25 수정 — stroke 기반, 색은 `currentColor` 하나라 부모 `text-*`가 지배)를 `components/gnb.tsx`·`/curator/[id]`가 쓰고, `/me` layout·`clip-list`는 **각자 인라인 `border-t` 스피너**를 쓴다. 모양이 다르다 — **합칠 때 인라인 둘을 `CustomSpinner`로 몰면 된다** |
| GNB 레이아웃 시프트 | 깜빡임(거짓 UI)은 닫혔지만 **시프트는 안 닫혔다.** 로그인 UI 폭이 닉네임 길이에 달렸는데 세션 확정 전엔 모르므로 **클라이언트에선 원리적으로 못 잡는다.** 닫으려면 서버에서 세션을 내려야 한다 → `done.md` 「GNB 세션 깜빡임」의 후보 ② |
| `/explore` | 페이지는 서버 컴포넌트(`searchParams` 수신)지만 **목록 조회는 여전히 클라이언트** — 첫 페이지 서버 렌더(SEO)는 미적용 |
| SEO | `robots.ts`·`sitemap.ts` 없음 → `plan.md` 「색인 가능성」으로 승격(2026-08-25). 루트 `og:image`는 2026-08-03 해결(`app/opengraph-image.tsx`) |
| 폴백 썸네일 | 해결(2026-08-03) — 정적 SVG 폐기, `clipThumbnailFallback` 컴포넌트(브랜드 마크만, 테마 토큰). `done.md` |

> **기조 변경**: 옛 백로그의 "업로더 표시 = 프라이버시 기조와 충돌하므로 제외"는 **폐기**. 익명 계정의 표시명은 사용자가 정한 닉네임이고 실명·이메일이 아니므로(공개 응답에서 email은 차단, memory `curator-profile-email-handling`), Phase G에서 **발견 통로**로 정식 채택했다.
