# 기술 기준과 확인된 제약

> 제품 정의는 [product.md](product.md), 활성 작업은 [plan.md](plan.md), 작업 규칙은 [rules.md](rules.md)가 맡는다. 이 문서는 **변경할 때 알아야 할 기술적 근거와 프로젝트 고유의 디자인 제약**을 기록한다. 실제 값은 코드가 정본이다.
>
> **코드 대조: 2026-09-09 전면 · 2026-09-16 부분.** 부분 재확인의 범위는 **「조회·응답·캐시 경계」의 페이징 계약 · 「개발·배포 환경」의 빌드·훅 배선 · 「스타일 시스템」 전체(design.md 흡수) · 「색인 경계」의 OG 누출**이다. **나머지 절은 2026-09-09 상태**이며 오늘 다시 보지 않았다. 어느 쪽이든 로컬 코드·설정의 확인이고 배포·DB·외부 서비스 재실측을 뜻하지 않는다. 날짜가 붙은 외부 관측은 당시 환경의 결과다. 의존성·배포 설정을 바꿀 때 적용 여부를 다시 확인한다.

## 필요한 근거 찾기

| 바꾸려는 것 | 읽을 절 |
|---|---|
| 패키지·빌드·배포 주소·DB 연결 | 개발·배포 환경 |
| 훅·정적 검사·문서 게이트 | 개발·배포 환경 「검증 경로」 |
| 로그인·승격·계정 보존 | 인증·세션 전략 |
| 삭제·집계·원본 길이 | DB 스키마 |
| 목록·정렬·사용자별 상태 | 조회·응답·캐시 경계 |
| 재생·탐색·입력 | 플레이어 경계 |
| 색·서체·삭제 UI·모바일 메뉴 | 스타일 시스템 |
| 검색 노출 | 색인 경계 |

파일 트리·함수 및 API 목록·버전 목록은 복제하지 않는다. 각각 저장소 검색, 라우트 코드, `package.json`·`pnpm-lock.yaml`에서 확인한다. 새 조사에서 **사실·관측 범위·제약**을 갱신하고, 아직 결정하지 않은 실행은 plan으로 보낸다.

## 개발·배포 환경

### 설정의 정본과 변경 위험

| 대상 | 정본 | 유지할 이유·확인 조건 |
|---|---|---|
| 앱 절대주소 | `lib/appUrl.ts` | auth 서버가 같은 앱에 있으므로 인증 baseURL과 metadataBase를 일치시킨다. Vercel 도메인 값에는 코드에서 스킴을 붙인다 |
| DB 연결 | `prisma.config.ts` · `lib/db.ts` | CLI와 런타임이 같은 DATABASE_URL을 쓴다. 개발 DB는 배포본과 공유한다(R18). 연결값을 출력해 확인하지 않는다 |
| 빌드 | `package.json` | **문서·UI 검증용으로 build를 실행하면 DB 마이그레이션이 실행된다.** `design-check`는 빌드에 연결돼 있지만 `docs-check`는 아니다. 두 검사는 각각 `node scripts/design-check.mjs`·`node scripts/docs-check.mjs`로 직접 실행한다. 훅의 범위와 한계는 「검증 경로」 참고 |
| pnpm overrides·빌드 허용 | `pnpm-workspace.yaml` | 2026-08-03 관측에서 pnpm 11의 package.json 쪽 설정이 적용되지 않았다. 설치 버전 변경 시 실제 해석 결과로 확인한다 |
| 모듈 경계·훅 명명 | `eslint.config.mjs` | auth/video 상호 임포트와 Zustand 훅 명명은 린트가 맡는다. 공유 관심사는 feature 밖으로 둔다 |
| 라우트 타입 | `next.config.ts` | typedRoutes 사용. 경로 모음을 만들 때 리터럴 타입을 보존한다. 타입 검사가 화면 동작까지 보증하지는 않는다 |

**푸시가 곧 마이그레이션이다** — build에 `prisma migrate deploy`가 있고 DB가 배포본과 공유되므로(R18), **프로덕션 배포가 아니라 브랜치 푸시로도 스키마가 바뀐다.** 2026-09-10에 `dev`로 올린 NOT NULL 마이그레이션(`46f48e6`)이 프로덕션 배포 전에 이미 적용돼 있었다 — 적용 주체가 프리뷰 빌드라는 것은 빌드 로그를 대조하지 않아 가설이다. 마이그레이션이 든 커밋은 **푸시 시점이 승인 지점**이다.

⚠️ **마이그레이션 폴더가 둘이고 하나는 비어 있다** — `20260910070602_require_video_duration`의 내용은 `-- This is an empty migration.`인데 **DB의 `_prisma_migrations`에 적용 기록이 남아 있다.** 진짜 SQL은 `…070632` 쪽이다. 빈 쪽을 지우면 「DB엔 있고 폴더엔 없는」 드리프트가 되고, 그 상태의 `migrate dev`는 공유 DB에 리셋을 제안한다. **이름이 겹치는 채로 두는 것이 가장 싸다.**

**DB 연결 제약** — 기존 운영은 unpooled 엔드포인트를 전제로 한다. pooled 연결로 교체하려면 런타임 조회뿐 아니라 마이그레이션 잠금 동작까지 별도로 검증한다. 과거 문서의 “pooled면 항상 실패”를 모든 Prisma·Neon 조합의 사실로 일반화하지 않는다.

**배포 환경 관측(2026-08)** — 배포 주소는 snipcut-app.vercel.app을 사용했고 snipcut.vercel.app은 제3자 점유였다. 스킴 없는 BETTER_AUTH_URL이 프리렌더를 깨뜨린 적이 있어 앱 주소의 중복 설정을 피했다. Google redirect URI는 localhost:8080과 프로덕션만 등록한 상태였으며 Preview 도메인은 대응하지 않았다. 지금 대시보드 설정을 재조회한 결과는 아니다.

**검증 환경** — localhost의 YouTube 봇월 때문에 cloudflared 터널을 사용한 이력이 있어 `allowedDevOrigins`를 유지한다. 모든 localhost 접속이 반드시 실패한다는 뜻은 아니다. `test/`의 alias는 앱과 맞추고, 문서는 한국어 표의 불필요한 diff를 줄이기 위해 prettier 대상에서 제외한다.

### 의존성 선택과 재검토 조건

- **React Compiler 유지**: 비호환으로 추정했던 오류가 훅 이름 문제였음이 확인됐다. 재발 시 라이브러리 교체보다 생성 코드·훅 인식부터 확인한다(R3).
- **axios 유지**: 401 처리를 전송 계층 한 곳에 모은다는 이유다. fetch 또는 QueryCache 처리로 교체하는 안은 현재 규모에서 교체 이득보다 회귀 비용이 커 기각했다.
- **ESLint 10 보류**: 당시 eslint-plugin-react의 context.getFilename 의존이 막았다. 상류가 해결됐는지는 업그레이드 착수 시 확인한다. 영구 비호환 판정이 아니다.
- **overrides는 보안 대응 부채**다. 상위가 해소 버전을 채택하면 제거를 검토한다. sharp는 Next가 선언한 범위 밖을 사용한 이력이 있으므로 Next 갱신 때 이미지 최적화 실호출을 확인한다. 과거 통과가 새 조합의 호환성을 보증하지 않는다.

당시 버전·오류·선택의 상세는 [기술 관측 이관 기록](done/2026-09.md#research-evidence-history)에 보존한다.

### 검증 경로

검사 범위는 `scripts/design-check.mjs`·`scripts/docs-check.mjs`가 정본이다. 문서 복사본 대조와 준수 스탬프는 운영하지 않는다. 정적 검사 통과는 화면의 가독성·대비·조작성이나 문서의 의미적 일치를 보증하지 않는다. 색의 배경 조합·긴 콘텐츠·모바일·키보드 포커스 등 변경한 표면의 결과를 별도로 확인한다.

문서 완료 게이트는 `scripts/doc-review-check.mjs`이며 Codex·Claude의 Stop 설정에 연결한다. 변경된 문서·코드와 주석은 `.agents/skills/doc-review/SKILL.md`로 검토한다. 코드 주석만 추출하는 파서 대신 코드 변경 전체를 검토 대상으로 삼는다.

`--snapshot`으로 검토 범위와 fingerprint를 얻고, `.doc-review/review.json`에 근거·승인 범위·중복 점검·한계를 기록한 뒤 `--verify`한다. 게이트가 두 정적 검사를 직접 실행하며, 파일 내용·HEAD·스테이징 또는 검토 기록이 바뀌면 이전 검증은 무효다. Stop은 재개된 턴에서도 우회하지 않는다. 검토 기록의 존재와 최신성을 검사할 뿐 내용의 진위까지 보증하지 않는다.

SessionStart는 `node scripts/doc-review-check.mjs --start`로 최초 기준을 초기화한다. 기존 기준은 덮어쓰지 않으며, 훅이 로드되지 않은 환경에서는 편집·커밋 전에 직접 실행한다. 이후에는 마지막 검증 커밋을 기준으로 보므로, 완료 전에 커밋해도 변경이 사라진 것으로 취급하지 않는다. 로컬 기준·검토·실행 기록은 `.doc-review/`에 두며 삭제하면 재초기화가 필요하다.

편집 후 검사기는 Claude의 file_path와 Codex의 command 패치 입력을 처리한다. [공식 규격](https://learn.chatgpt.com/docs/hooks)상 매처가 일치하는 것과 실제 앱에서 호출되는 것은 다르다.

⚠️ **훅은 node가 사용자 PATH에 있어야 돈다.** 훅 셸은 `~/.bashrc`를 읽지 않아 fnm의 `fnm env`가 걸리지 않는다. 그래서 2026-09-04~09-18에 이 저장소의 훅 호출이 **전부** `node: command not found`(127)로 끝났다 — 세션 기록상 성공 0건. Claude 앱은 **종료 코드 2만 막고** 나머지는 `hook_non_blocking_error`로 흘려보내서, 편집 후 검사와 Stop 게이트가 두 주 가까이 조용히 꺼져 있었다. 대응 둘:

- 사용자 `Path`에 fnm 기본 별칭 `%APPDATA%\fnm\aliases\default`를 둔다. 앱은 뜰 때 환경을 물려받으므로 **트레이까지 완전히 종료**해야 반영된다(창만 닫으면 본체가 남는다 — 실측).
- 훅 명령을 `… || exit 2`로 감싼다. 스크립트는 0·2로만 끝나므로 바뀌는 건 node 부재(127)·중도 사망(1)뿐이고, 이제 그 경우 막으면서 드러난다. Stop만은 `|| exit 2` 그대로면 **node가 없을 때 매 턴 막혀 루프가 된다**(2026-09-18 실제 발생). 그래서 실패 시 `stop_hook_active`가 참이면 통과시킨다 — node 부재면 입력이 안 읽힌 채 남아 grep이 보고 **한 번만** 막는다. 게이트가 막은 경우(2)는 스크립트가 입력을 이미 소비해 grep이 못 보므로 재개된 턴에서도 계속 막는다.

실제 호출은 **세션 기록의 `hook_success`**와 `.doc-review/last-stop.json`의 `session`으로 확인한다(2026-09-18 첫 성공). Claude 앱은 `turn_id`를 넘기지 않아 `turn`은 `null`이다. 수동 시험은 `session`이 `null`로 남으므로 자동 실행과 구분된다.

## 인증·세션 전략

**정본** — `lib/auth.ts` · `hooks/useSession.ts` · `lib/axios.ts` · `app/api/cron/cleanup/route.ts`.

### 정체성과 보존은 별개다

better-auth의 DB 세션을 사용한다. 익명은 재인증 자격증명이 없어 쿠키를 잃은 뒤 로그인하면 새 계정이 된다. **DB에 클립이 남는 것과 사용자가 다시 접근할 수 있는 것은 다르다.**

| 항목 | 현재 기준 | 이유·한계 |
|---|---|---|
| 세션 수명 | 30일, sliding expiration | 7일 기본값이면 30일 보존 정책보다 익명 정체성이 먼저 사라진다. 7일 보존으로 줄이는 안은 보관함의 가치와 계정 연결 기회를 줄여 기각 |
| 익명 TTL | 30일 내 갱신된 세션이 없고 공개 클립도 없는 익명 계정 | 세션 만료일이 아닌 updatedAt으로 활동을 판정한다. 세션이 하나도 없는 계정도 대상이다 |
| 공개 클립 보유 익명 | TTL 제외 | **계정 단위** 예외여서 그 계정의 비공개 클립도 남는다 |
| Google 계정 | 익명 TTL 제외 | 로그아웃은 세션 종료, 탈퇴는 계정 삭제 |
| 익명 이탈 UI | 나가기 = 탈퇴 | 단순 로그아웃만 제공하면 계정은 남고 소유자가 다시 제어할 수 없다 |

세션 수명과 계정 비활동 기준은 같은 30일이어도 서로 다른 양이라 상수를 공유하지 않는다. 당시 better-auth 내부 관측에서 expiresIn 증가는 기존 세션의 다음 조회에 반영됐지만 감소는 즉시 소급되지 않았다. 수명을 바꾸면 설치 버전의 갱신 계산도 확인한다.

### 승격은 이관이다

당시 anonymous 플러그인은 Google 로그인으로 새 세션이 만들어진 **뒤** onLinkAccount를 호출했다. 기존 익명 행에 자격증명만 붙이는 모델이 아니므로, 소유 데이터 이관과 익명 계정 삭제를 하나의 트랜잭션으로 묶는다.

- 플러그인의 자동 삭제를 끈 대신 **동일 사용자·새 익명 세션 가드**를 훅 앞에 유지한다. 빠지면 승격 대상 계정 자체를 삭제할 수 있다.
- newUser는 세션 형태여서 식별자는 newUser.user.id다. 당시 느슨한 타입은 잘못된 접근을 막지 못했다.
- 소유 테이블이 늘면 이관도 함께 검토한다. 좋아요·북마크는 기존 Google 계정과 중복될 수 있어 단순 userId UPDATE로는 충분하지 않다.
- 좋아요는 중복 제거 후 likeCount를 다시 센다. 북마크는 카운터가 없다. 계정 삭제의 SetNull에 좋아요 이관을 맡기면 취소할 수 없는 고아 표와 중복 투표가 생긴다.
- Google 재로그인으로 사용자 닉네임을 덮어쓰지 않도록 overrideUserInfoOnSignIn을 활성화하지 않는다.

### 공개 프로필과 수집 범위

표시용 name·description은 User의 공개 프로필 관심사로 두었다. 비공개 설정·분석처럼 다른 관심사가 생기면 별도 테이블을 재검토한다. additionalFields는 서버와 클라이언트 타입 양쪽 배선이 필요하며, authClient의 서버 auth 참조는 **import type**으로 제한한다.

닉네임은 URL 식별자가 아니다. 중복이 가능하므로 이름으로 사용자를 조회하지 않는다. 고유 주소가 필요해지면 표시 이름과 분리한 unique 슬러그를 검토한다. 이는 구현 승인이나 현재 기능이 아니다.

Google scope는 openid·email로 제한한다. 익명 이메일은 플러그인의 생성 식별자이며 실사용자 주소처럼 노출하지 않는다. **익명이므로 개인정보가 전혀 없다는 결론은 내리지 않는다.** IP 추적을 끈 설정과 별개로 userAgent는 저장되는 구조다. 2026-08-06 DB 관측에서 ipAddress는 null이 아니라 빈 문자열이었다. 현재 데이터 전수 확인을 대신하는 수치가 아니다.

### 확인된 한계 — 401 경로

401 인터셉터는 UI의 logout을 거치지 않고 authClient.signOut을 직접 호출한다. **익명 로그아웃 버튼을 숨긴 것으로 이 경로까지 막힌 것은 아니다.** 불필요한 401이 발생하면 익명 계정 접근을 잃을 수 있고, 이 경로는 useSession의 queryClient.clear도 거치지 않는다.

이는 2026-09-09 코드 대조로 확인한 구조적 한계다. 실제 오동작 발생 빈도는 측정하지 않았다. 인증 경계 개선을 열 때 401 원인·세션 종료·캐시 정리의 책임을 함께 결정한다.

## DB 스키마

**정본은 `prisma/schema.prisma`다.** 아래 요약은 기존 docs-check의 필드 누락 검사와 함께 유지하는 제한된 중복이다(R16). 타입·제약의 최종 판정은 스키마와 마이그레이션을 읽는다.

```prisma
// DB 레벨 외래키. Like.user는 SetNull, 나머지는 Cascade.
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
  ipAddress?, userAgent?,  // better-auth 기본 스키마. 실제 저장값의 과거 관측은 인증 절 참조
  userId  @@index([userId])
  user User @relation(..., onDelete: Cascade)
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
  video Video @relation(..., onDelete: Cascade)
  user User? @relation(..., onDelete: SetNull)
  createAt DateTime @default(now())
  @@unique([videoId, userId]) @@index([userId])
}

model Bookmark {
  id       Int      @id @default(autoincrement())
  videoId  Int      // Cascade
  userId   String   // ⚠ Like와 달리 non-null + Cascade — 담은 사람이 사라지면 담기도 사라진다
  video Video @relation(..., onDelete: Cascade)
  user User @relation(..., onDelete: Cascade)
  createAt DateTime @default(now())
  @@unique([videoId, userId]) @@index([userId])
}
```

### 삭제와 집계의 의미

- **Like.user만 SetNull**, 다른 관계는 Cascade다. 사용자 삭제 후에도 클립에 남은 반응을 유지하려는 결정이다. 클립 자체가 삭제되면 그 좋아요도 삭제된다.
- Bookmark는 개인 보관 목록이라 사용자와 함께 사라진다. 좋아요 목록은 반응의 역조회이고, 북마크 목록은 보관 기능 자체다. 두 목록을 내 화면에서 함께 찾는 것과 같은 행위로 취급하는 것은 다르다.
- 필수 videoId에 SetNull을 걸지 않는다. 당시 Prisma validate는 경고와 성공을 함께 출력했고 실제 삭제는 NOT NULL 제약에 막혔다.
- soft-delete·복구 경로가 없다. 삭제 UI가 되돌리기를 약속해서는 안 된다.

### 원본 길이 제약

duration은 **생성 시 플레이어에서 얻어 저장한 보조 정보**다. 표시할 때마다 영상을 재생해 읽거나 Data API를 부르는 안을 피한 이유는 카드·서버 렌더에서도 같은 값을 쓰기 위해서다.

| 계약 | 기준·한계 |
|---|---|
| 요청 필수 / 응답 non-null | 2026-09-10에 좁혔다(`46f48e6`). 요청에서 생략할 수 없고 스키마 컬럼도 `Int`다. 옛 계약은 optional/nullable이었고 응답 파서의 null 수용은 걷혔다. **DB에도 적용됐다** — 같은 날 `information_schema`에서 `is_nullable = NO`를 확인했다. 값은 그전에 전부 채워져 있었다(배포본 기준 null 0) |
| 클라이언트가 신뢰 못 하는 길이 | **저장을 막는다.** 키를 생략해 저장을 계속하던 옛 계약이 12시간 상한을 우회시켰다 — 판별은 하고 배제는 못 했다. 잘못된 값을 직접 보낸 요청은 서버가 여전히 거른다 |
| 12시간 상한 | 당시 YouTube 업로드 한도를 근거로 고른 방어값. `lib/youtube.ts`가 값의 정본이다 |
| 라이브 | 길이가 유한하면서 계속 자랄 수 있다. 12시간 미만 라이브는 이 방어를 통과하므로 **라이브 판별 장치가 아니다** |

2026-09-01 관측에서 라이브 길이 1,014,193초가 저장됐고 다른 시점의 endAt과 17배 차이가 났다. 유한성·endAt 이하 여부만으로 고정된 원본 길이를 보장할 수 없었다. 라이브를 정확히 제외하려면 별도 식별 수단과 비용을 합의한다. `scripts/duration-check.ts`는 프로덕션 DB를 읽으므로 일반 check에 넣지 않는다.

youtubeId의 nullable은 옛 행 호환을 위한 것이다. 새 저장은 단일 영상 식별자가 있어야 한다. 영상 식별자 없는 플레이리스트를 허용하면 같은 구간이 다른 영상에 적용돼 재현할 수 없다.

## 조회·응답·캐시 경계

**정본** — `features/video/types/video.ts` · `lib/api.ts` · `lib/pagination.ts` · `features/video/api/video.keys.ts`.

### 공개 응답과 페이지네이션

- 공개 조회는 isPublic 조건을 유지한다. 좋아요·북마크 목록도 비공개로 바뀐 클립을 제외한다. 공개 작성자 정보에 email을 섞지 않는다.
- **isBookmarked는 현재 공개 목록에도 포함된다.** “상세에만 존재”라는 옛 설명은 폐기한다.
- 성공 봉투는 result와 선택적 meta, 에러는 HTTP status와 message다. better-auth와 내부 cron은 별도 계약이다. 타입 선언과 런타임 응답 검증을 동일시하지 않는다(R20).
- 좋아요 응답 카운터는 변경 후 서버 값이다. 시작 시점 값을 보내면 클라이언트가 낙관적 값을 낡은 수로 되돌린다. 중복 요청은 실제 행 변경이 있었을 때만 집계에 반영한다.
- **페이징 방식이 표면마다 다르다** — `/api/video/my`(`/me/clips`)만 offset이고(`skip`·`take`에 `count`를 한 트랜잭션에서 읽어 `meta.total`을 돌려준다), `public`·`liked`·`bookmarked` 셋은 id 커서다. 넷 다 `lib/pagination.ts`를 쓰지만 `my`가 가져가는 건 `PAGE_SIZE`뿐이다. 갈린 경위는 `done.md` 「내 클립 페이지 — 커서를 떼고 페이지네이션으로」. **바로 아래 「id 커서」 항목은 커서 셋에만 걸린다** — tie-break는 양쪽 다 필요하다.
- **id 커서는 정렬 축을 바꿔도 견딘다**(2026-09-09 실측). 「id 커서와 정렬은 함께 설계된 계약이라 정렬만 인기순·길이순으로 바꾸지 않는다」는 옛 판단은 폐기한다 — 시드 21개에 페이지 3으로 7페이지를 돌려 `cursor: { id }`·`skip: 1` 규약 그대로 중복 0·누락 0·순서 일치였고 `lib/pagination.ts`는 안 건드렸다.
- ⚠️ **단 tie-break가 없으면 동률 구간에서 행이 샌다.** 같은 실측에서 `orderBy: { likeCount: "desc" }` 단독은 21행 중 **하나를 잃었다**(순서도 어긋났다). 정렬 축이 무엇이든 `orderBy` 끝에 `{ id: "desc" }`를 붙인다. **7행에서는 유무가 안 갈렸고 21행에서 갈렸다**(R15).
- ⚠️ **값이 바뀌는 축으로 커서 정렬하면 페이지 사이에 행이 움직인다.** 공개 목록 인기순(`likeCount`)에서 1페이지를 본 뒤 좋아요가 눌리면 그 클립이 경계를 넘어 **중복되거나 빠질 수 있다** — Prisma는 커서 행의 **현재** 값으로 위치를 찾는다(*가설* — 좋아요를 누르며 넘기는 실측은 안 했다). tie-break로는 못 막는다. 공개 21개 규모라 받아들였고 클라이언트 `id` 중복 제거도 두지 않았다(2026-09-18). 규모가 커지면 점수 스냅샷·결과 스냅샷을 검토한다 — 기각 경위는 `done.md` 「공개 목록 — 검색·정렬」.
- DB 관계를 include할 때 최상위 Video 관계와 user 내부 관계를 혼동하지 않는다. 타입 검사만으로 잉여 키가 잡히지 않았던 사례는 R19를 따른다.
- **nullable 컬럼으로 정렬하면 null 자리가 방향에 따라 뒤집힌다.** Postgres 기본은 ASC에서 NULLS LAST, **DESC에서 NULLS FIRST**다(2026-09-09 DB에 직접 질의). 오름차순만 보고 맞다고 판단하면 내림차순에서 **값을 모르는 행이 「가장 큰」 자리를 차지한다.** 방향을 주는 정렬 축이 nullable이면 `{ sort, nulls }`로 명시한다 — Prisma는 그 형태를 **nullable 필드에만** 열어주므로(non-null에 주면 TS2322) 컬럼이 NOT NULL이 되는 순간 타입 에러가 정리 시점을 알려준다. 처음 겪은 자리는 `/me/clips` 길이순이고, `duration`이 NOT NULL이 되면서 **지금 이 조건에 걸리는 정렬 축은 없다**(2026-09-10).

### 캐시 소유권

분할 기준은 **키 팩토리가 나타내는 캐시 계열**이다. 필터별 publicList는 여러 키지만 같은 계열이다. 훅마다 파일을 만드는 안은 캐시 정합성 규약이 흩어져 기각했다.

- 값을 직접 고치는 훅은 그 캐시의 파일에 둔다. invalidate만 하는 캐시는 소유가 아니다.
- 다른 파일이 캐시 값을 고쳐야 하면 소유 파일의 patch 헬퍼를 쓴다.
- 두 캐시를 동시에 고치는 경우는 소비 맥락으로 정한다. 이런 예외가 셋이 되면 분할 축을 다시 검토한다.
- publicList 낙관적 갱신은 필터별 캐시를 함께 반영한다. 상세 initialData는 초기 씨앗이며, 이후 상태는 Query 캐시가 맡는다. 뒤로가기의 옛 RSC props를 useState로 다시 받아 상태를 되감지 않는다.
- **예외 — `/me/clips/[id]` 미리보기는 Query 캐시 없이 서버 prop을 useState로 쥔다.** 소유자 단건 API가 없어서다. 그래서 공개 토글 성공마다 `router.refresh()`로 렌더 결과를 새로 받는다 — 없으면 스위치를 끄고 뒤로→앞으로 갔을 때 옛 값(공개)이 되살아났다(2026-09-17, Next 16.2.12 dev 실측). 요청이 끝나기 전에 화면을 떠나면 `mutate` 콜백이 안 불려 이 틈은 남는다. 소유자 단건 API가 생기면 캐시로 옮겨 예외를 없앤다.
- Query에서 InfiniteQuery로 바꿀 때 같은 키에 남은 옛 데이터 형태를 확인한다. 서버 결함처럼 보이는 빈 목록이 캐시 형태 문제였던 사례가 있다(R17).

사용자별 데이터가 든 키에 userId가 없으므로 logout·withdraw에서 캐시를 비운다(R13). Google 승격은 이관 후 페이지가 다시 열리는 경로를 전제로 한다. **401 종료 경로는 위에 적은 별도 한계**이며 모든 계정 경계가 해결됐다고 읽지 않는다.

## 플레이어 경계

Player는 store를 직접 참조하지 않는 순수 UI로 유지한다. 편집·목록 선택의 맥락은 호출자가 소유한다. Clip의 onSelect를 선택 prop으로 되돌리면 플레이어 없는 화면에서도 홈 동작에 암묵적으로 기대는 문제가 돌아온다.

현재 구현은 currentTime 폴링으로 구간 루프를 처리한다. 타임바 탐색은 드래그 중 재생을 멈춰 루프와 충돌을 피한다. **진행 요소의 인라인 scaleX에 Tailwind scale 유틸을 겹치지 않는다** — 별도 scale 속성과 합성돼 진행 폭이 사라졌던 사례가 있다.

mute는 앱 컨트롤이 소유하는 controlled prop으로 두었다. 외부에서 상태를 바꾸는 경로가 생기면 동기화 전제를 재검토한다. 편집 단축키는 editable이 명시적으로 열린 표면에서만 작동한다(R5). 재생·입력 실패를 판단할 때는 백그라운드 탭과 도구의 입력 방식을 구분한다(R24).

## 스타일 시스템

색·타이포·모션의 값은 `app/globals.css`, 조작 요소의 기본값은 `components/ui`가 정본이다. 값의 복사본은 두지 않는다. 이 절은 코드만으로 복원하기 어려운 **선택 이유·적용 범위·예외**를 둔다. 화면별 역할은 `product.md` 「표면별 역할」을 따른다. 팔레트 선택 근거는 [팔레트 — 왜 하필 그 값인가](done/2026-08.md#palette-why).

### 시각적 선택과 적용 범위

- 무채색 지면과 레드 액센트, 라이트 단일을 유지한다. 좋아요에 별도 빨강을 추가하지 않는다. 순수 흑백·3색 그라디언트를 새로 도입하지 않으며, 기본 색은 불투명 토큰으로 정의한다(`scrim`은 미디어 오버레이 예외). 상태 표현에 토큰의 투명도를 쓰는 것은 별개다.
- 레드 액센트는 `--primary`이고 CSS `--accent`는 회색이다. `--stage`는 본문색과 값이 같아도 감상용 프레임을 독립적으로 조정하기 위한 토큰이다. 홈의 편집용 영상 면과 감상용 프레임을 같은 용도로 취급하지 않는다.
- Pretendard 단일 서체를 쓴다. 검토했던 디스플레이 서체는 라틴 전용이어서 한글 헤딩에 폴백이 생겼다. 시간·개수·길이·비율에는 별도 mono 서체 대신 `tabular-nums`를 쓴다.
- 타입 크기·간격은 Tailwind 기본 스케일을 재사용한다. 일부 `--text-*`만 덮어 크기 순서가 뒤집힌 전례가 있어 재정의하지 않는다. 병행 `--space-*` 체계나 쓰이지 않는 공통 이징·지속시간 토큰도 만들지 않는다.
- 카드의 같은 경계를 사방 테두리와 그림자로 중복 강조하지 않는다. 시트의 한 변 테두리와 떠 있음을 나타내는 그림자는 허용한다. blur는 깊이·미디어 위 가독성에 기여하는지 화면으로 판단한다.
- 공개 상태 표시처럼 같은 정보를 중복하는 표식은 줄인다. 표식 유무로 자식 수가 변하는 행은 `justify-between` 때문에 다른 요소가 이동하지 않도록 정렬을 고정한다. 모든 이진 상태의 라벨을 생략하라는 규칙은 아니다.
- 도구·관리 화면은 작업 내용의 정렬을 우선한다. 모든 자식 요소의 중앙 정렬을 금지하는 뜻은 아니다. 약관·정책은 읽기 폭과 타이포그래피를 우선하고 장식을 추가하지 않는다. 발견 화면이라는 이유로 그리드까지 피드로 바꾸지 않는다.
- 화면 목적에 맞게 간격을 정하고 헤딩과 다음 본문이 한 묶음으로 읽히는지 확인한다. 반복되는 등장 연출과 한 요소의 중복 호버 효과는 피한다. 이런 판단은 정적 검사로 대체하지 않는다.

### 조작 크기와 모션

버튼 크기는 기존 `size` variant로 고른다. 밀집한 면은 `icon-sm`·`icon-xs`를 재사용하고 `icon-xs`보다 줄이지 않는 것이 프로젝트 정책이다. 인접 타깃 간격은 `gap-2` 이상으로 둔다. 이는 WCAG의 예외 없는 절대 하한이라는 뜻은 아니다. 좁은 화면 전용 GNB 시트는 44px 타깃을 쓰는 예외이고, 이때 상자·아이콘 크기를 따로 조정한다. 모든 화면에 44px를 적용하는 안의 기각 근거는 [터치 타깃 — 기각 둘과 밀도 실측](done/2026-09.md#design-doc-repair)을 참고한다.

`asChild`의 자식으로 SVG 자체를 넘겨 버튼을 없애지 않는다. 실제 링크 등 올바른 상호작용 요소로 대체하는 경우와 구분하고 접근명을 확인한다.

전이 속성을 명시하며 레이아웃 속성의 애니메이션은 피한다. 포커스 링의 `box-shadow`는 즉시 표시하고 색 전이는 허용한다. 포커스 모양은 공통 UI 기본값을 재사용한다. Google 버튼은 인라인 브랜드 테두리 때문에 링 오프셋을 쓰는 예외다.

reduced-motion은 전역 CSS에서 처리한다. 로딩 표시의 예외와 Radix 언마운트를 위한 0이 아닌 애니메이션 지속시간은 임의로 제거하지 않는다. 실측 근거는 `done/2026-09.md` 「포커스 링과 reduced-motion」에 있다.

### 대비 하한

조작 경계를 테두리로 전달할 때는 `--input`을 사용한다. 기존 실측에서 `--border`는 지면 대비 **1.36:1**로 장식 구분선용이었다. 다만 모든 버튼이 테두리만으로 식별되는 것은 아니므로 채움·라벨·주변 면을 함께 판단한다. **배선 완료 상태가 아니다** — `components/ui/button.tsx`의 outline variant는 `border-border`를 쓴다. 해당 표면의 렌더 판정과 수정 여부는 plan의 「디자인 시스템 감사」에 남긴다.

`text-primary`는 `bg-background` 위에서만 쓴다. 액센트의 천장을 카드가 아니라 **지면이 정하기 때문**이고(4.5:1 → L 0.575), 카드 위로 옮기면 천장이 L 0.555로 내려간다. **기계가 안 잡는다.** 카드 위의 레드는 버튼 fill·슬라이더 썸·좋아요 아이콘·포커스 링처럼 비텍스트 UI(3:1)로만 둔다.

지면을 바꾸면 보조색을 반드시 다시 푼다 — 지면에 종속이라 눈으로 맞추면 조용히 미달한다.

### 다크·서체 배선

라이트 단일 운영이다. `app/globals.css`의 custom dark variant는 OS 설정만으로 dark 유틸이 활성화되는 것을 막으려고 유지한다. 잔여 dark 클래스 개수로 이 선언의 필요를 판정하지 않는다.

서체 별칭의 실패 기준은 자기참조 모양이 아니라 **정의처가 없는가**다. localFont의 variable 정의까지 확인한다(R21). 과거 mono 자기참조는 code·pre·kbd 기본 폴백도 막았고 제거 후 복구됐다. 날짜를 다시 표시할 때는 서버·브라우저의 로케일과 타임존을 고정한다. 2026-07-20에 UTC/KST 차이로 하이드레이션 불일치를 관측했다.

### 파괴적 액션

복구 기능이 없어 클립 삭제는 확인 다이얼로그를 사용한다. “공유 링크가 끊긴다”는 설명은 공개 클립에만 맞는다. 탈퇴도 결과를 명시한다. 색상 차이는 확인 절차의 대체물이 아니다. 확인을 사후 실행 취소로 대체하려면 실제 복구 경로가 먼저 있어야 한다.

### 예외 3곳

| 위치 | 토큰 예외의 이유 | 팔레트 변경 시 |
|---|---|---|
| `components/curator-avatar.tsx` | 사용자 식별을 위한 생성 색 | 테마에 맞춰 바꾸지 않는다 |
| `app/opengraph-image.tsx` | 현재 Satori 렌더 경로에 앱 CSS 토큰이 전달되지 않는다 | 대응 색을 함께 동기화한다 |
| `components/googleButton.tsx` | 외부 브랜드 규격을 따르는 버튼 | 앱 팔레트로 바꾸지 않는다 |

Google 버튼은 당시 가이드의 light 테마를 선택했다. neutral은 밝은 앱 배경에 묻혀 기각했고, Pretendard 사용은 서체 의존성 추가 비용 때문에 선택한 이탈이다. **이탈을 가이드 준수로 선언하지 않는다.** 색·stroke·패딩·문구·서체를 바꾸거나 브랜드 심사를 준비할 때 공식 가이드를 재확인한다. 2026-08-06에 읽은 규격값은 [기술 관측 기록](done/2026-09.md#research-evidence-history)에 있다.

슬라이더는 예외가 아니다. 당시 react-range의 getTrackBackground는 색을 파싱하지 않고 gradient 문자열에 보간하므로 CSS 변수를 전달할 수 있었다.

### GNB 가로 예산

2026-09-08 실측에서 비로그인 필요 폭은 좌측 236 + 우측 372 + 패딩 32 = **640px**였다. 최대 20자 닉네임 로그인 상태는 619px였다. 640px 전환은 여유가 없어 **md(768px)**를 골랐다. 이는 당시 문구·서체·버튼 조합의 값이며 어떤 닉네임·번역에서도 성립하는 상한은 아니다.

현재 코드는 768px 미만에서 시트로 접는다. 당시 320·375px 오버플로는 0이었다. Wordmark를 축약하는 안은 시트 전환으로 공간이 확보돼 채택하지 않았다. 세션 로딩 시 거짓 UI를 숨기는 것과 최종 메뉴 폭 변화는 별개다. 이전의 “클라이언트에서는 시프트를 원리적으로 못 막는다”는 단정은 유지하지 않는다. 예약 공간·표시 정책도 검토할 수 있으며 서버 세션 전달만이 유일한 해법은 아니다.

**세로 임계는 598px다**(2026-09-03 실측). 폰 가로모드의 약 310px는 그 아래여서 현재 기하가 성립하지 않는다 — 스냅 해제·크롬 축소 같은 별도 배치가 필요하다. 기존 기하를 다시 짓는 비용 때문에 대응하지 않았다(`done.md` 「항상 프레임」·「`/explore` 피드 전환을 안 샀다」).

## 색인 경계

`app/robots.ts`·`app/sitemap.ts`는 이미 구현돼 있다. SEO 미착수 항목으로 남기지 않는다.

- sitemap은 공개 클립과 공개 클립 보유 큐레이터만 담는다. 프로필의 0클립 noindex 조건과 함께 유지한다.
- /me 하위는 noindex 헤더가 맡고 /api는 robots의 disallow 대상이다. 차단과 색인 제외를 같은 기능으로 취급하지 않는다.
- /explore는 서버 페이지지만 목록 조회는 클라이언트다. 서버 페이지라는 이유만으로 목록 첫 페이지가 서버 렌더됐다고 판단하지 않는다.
- sitemap은 공개 이후 새 URL을 반영하려고 시간 단위로 재생성한다. 파일 존재나 설정 확인은 실제 검색엔진 수집·색인의 성공 증거가 아니다.
- ⚠️ **클립 상세의 공개 조건을 완화하면 OG로 샌다** — `app/clip/[id]/page.tsx`의 `generateMetadata`가 조회와 **같은 `cache()` 함수**를 쓰고 `openGraph`에 제목·`ogThumbnail`을 싣는다. 비공개가 조회되는 순간 제목·썸네일이 메타데이터로 나가므로 분기가 함께 필요하다. 그 파일에는 `robots`·`noindex` 선언도 없다. `app/sitemap.ts`는 `where: { isPublic: true }`로 따로 거른다.

## 남은 확인의 경계

실행 범위·순서는 plan.md에서만 관리한다. 여기의 제약은 자동 착수 신호가 아니다.

| 대상 | 재확인할 때 |
|---|---|
| 401과 익명 접근·캐시 정리 | 인증 경계 개선 시 위 401 경로부터 검토 |
| 응답 계층의 구속력 | plan의 응답 계층 작업을 재개할 때 실제 parse·타입 배선을 대조 |
| 스피너 중복 | 통합 작업을 열면 당시 파일 목록 대신 현재 사용처를 검색 |
| 배포 시크릿·cron | 배포 설정 변경 시 확인. cleanup 정상 호출도 삭제를 실행하므로 단순 읽기 검증으로 취급하지 않는다 |
| 디자인 적용·자동 검사 | 스타일 시스템의 적용 범위와 실제 렌더를 대조. 훅 설정과 실행 증거를 구분 |

[기술 관측 이관 기록](done/2026-09.md#research-evidence-history)은 이전 research의 재현 불가능한 세부 근거를 보존한다. 거기의 당시 처방을 현재 지시로 다시 가져오지 않는다.
