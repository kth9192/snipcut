# 기술 기준과 확인된 제약

> 제품 정의는 [product.md](product.md), 활성 작업은 [plan.md](plan.md), 작업 규칙은 [rules.md](rules.md), 디자인 값은 [design.md](../design.md)가 맡는다. 이 문서는 **변경할 때 알아야 할 기술적 근거와 제약**을 기록한다.
>
> **코드 대조: 2026-09-09.** 로컬 코드·설정의 확인이며 배포·DB·외부 서비스 재실측을 뜻하지 않는다. 날짜가 붙은 외부 관측은 당시 환경의 결과다. 의존성·배포 설정을 바꿀 때 적용 여부를 다시 확인한다.

## 필요한 근거 찾기

| 바꾸려는 것 | 읽을 절 |
|---|---|
| 패키지·빌드·배포 주소·DB 연결 | 개발·배포 환경 |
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
| 빌드 | `package.json` | build는 마이그레이션 → check → Next 빌드 순서다. **문서·UI 검증용으로 무심코 실행하면 DB가 바뀔 수 있다** |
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
- **isBookmarked는 현재 공개 목록에도 포함된다.** “상세에만 존재”라는 옛 설명은 폐기한다. 타입 파일의 상세 전용 주석도 구현과 어긋나므로 해당 코드 편집 시 정리한다.
- 성공 봉투는 result와 선택적 meta, 에러는 HTTP status와 message다. better-auth와 내부 cron은 별도 계약이다. 타입 선언과 런타임 응답 검증을 동일시하지 않는다(R20).
- 좋아요 응답 카운터는 변경 후 서버 값이다. 시작 시점 값을 보내면 클라이언트가 낙관적 값을 낡은 수로 되돌린다. 중복 요청은 실제 행 변경이 있었을 때만 집계에 반영한다.
- **id 커서는 정렬 축을 바꿔도 견딘다**(2026-09-09 실측). 「id 커서와 정렬은 함께 설계된 계약이라 정렬만 인기순·길이순으로 바꾸지 않는다」는 옛 판단은 폐기한다 — 시드 21개에 페이지 3으로 7페이지를 돌려 `cursor: { id }`·`skip: 1` 규약 그대로 중복 0·누락 0·순서 일치였고 `lib/pagination.ts`는 안 건드렸다.
- ⚠️ **단 tie-break가 없으면 동률 구간에서 행이 샌다.** 같은 실측에서 `orderBy: { likeCount: "desc" }` 단독은 21행 중 **하나를 잃었다**(순서도 어긋났다). 정렬 축이 무엇이든 `orderBy` 끝에 `{ id: "desc" }`를 붙인다. **7행에서는 유무가 안 갈렸고 21행에서 갈렸다**(R15).
- DB 관계를 include할 때 최상위 Video 관계와 user 내부 관계를 혼동하지 않는다. 타입 검사만으로 잉여 키가 잡히지 않았던 사례는 R19를 따른다.
- **nullable 컬럼으로 정렬하면 null 자리가 방향에 따라 뒤집힌다.** Postgres 기본은 ASC에서 NULLS LAST, **DESC에서 NULLS FIRST**다(2026-09-09 DB에 직접 질의). 오름차순만 보고 맞다고 판단하면 내림차순에서 **값을 모르는 행이 「가장 큰」 자리를 차지한다.** 방향을 주는 정렬 축이 nullable이면 `{ sort, nulls }`로 명시한다 — Prisma는 그 형태를 **nullable 필드에만** 열어주므로(non-null에 주면 TS2322) 컬럼이 NOT NULL이 되는 순간 타입 에러가 정리 시점을 알려준다. 처음 겪은 자리는 `/me/clips` 길이순이고, `duration`이 NOT NULL이 되면서 **지금 이 조건에 걸리는 정렬 축은 없다**(2026-09-10).

### 캐시 소유권

분할 기준은 **키 팩토리가 나타내는 캐시 계열**이다. 필터별 publicList는 여러 키지만 같은 계열이다. 훅마다 파일을 만드는 안은 캐시 정합성 규약이 흩어져 기각했다.

- 값을 직접 고치는 훅은 그 캐시의 파일에 둔다. invalidate만 하는 캐시는 소유가 아니다.
- 다른 파일이 캐시 값을 고쳐야 하면 소유 파일의 patch 헬퍼를 쓴다.
- 두 캐시를 동시에 고치는 경우는 소비 맥락으로 정한다. 이런 예외가 셋이 되면 분할 축을 다시 검토한다.
- publicList 낙관적 갱신은 필터별 캐시를 함께 반영한다. 상세 initialData는 초기 씨앗이며, 이후 상태는 Query 캐시가 맡는다. 뒤로가기의 옛 RSC props를 useState로 다시 받아 상태를 되감지 않는다.
- Query에서 InfiniteQuery로 바꿀 때 같은 키에 남은 옛 데이터 형태를 확인한다. 서버 결함처럼 보이는 빈 목록이 캐시 형태 문제였던 사례가 있다(R17).

사용자별 데이터가 든 키에 userId가 없으므로 logout·withdraw에서 캐시를 비운다(R13). Google 승격은 이관 후 페이지가 다시 열리는 경로를 전제로 한다. **401 종료 경로는 위에 적은 별도 한계**이며 모든 계정 경계가 해결됐다고 읽지 않는다.

## 플레이어 경계

Player는 store를 직접 참조하지 않는 순수 UI로 유지한다. 편집·목록 선택의 맥락은 호출자가 소유한다. Clip의 onSelect를 선택 prop으로 되돌리면 플레이어 없는 화면에서도 홈 동작에 암묵적으로 기대는 문제가 돌아온다.

현재 구현은 currentTime 폴링으로 구간 루프를 처리한다. 타임바 탐색은 드래그 중 재생을 멈춰 루프와 충돌을 피한다. **진행 요소의 인라인 scaleX에 Tailwind scale 유틸을 겹치지 않는다** — 별도 scale 속성과 합성돼 진행 폭이 사라졌던 사례가 있다.

mute는 앱 컨트롤이 소유하는 controlled prop으로 두었다. 외부에서 상태를 바꾸는 경로가 생기면 동기화 전제를 재검토한다. 편집 단축키는 editable이 명시적으로 열린 표면에서만 작동한다(R5). 재생·입력 실패를 판단할 때는 백그라운드 탭과 도구의 입력 방식을 구분한다(R24).

## 스타일 시스템

색·타이포·모션의 **값**은 `app/globals.css`가 정본이고 루트 design.md가 사람이 읽는 표로 싣는다(검사 C1·C2·F가 대조한다). 여기에는 **적용할 때 지켜야 할 제약과 기술적 예외**를 둔다. 왜 그 값인가는 [팔레트 — 왜 하필 그 값인가](done/2026-08.md#palette-why).

### 대비 하한

조작 가능한 요소의 경계는 `--input`(지면 대비 **4.61:1**)을 쓴다. `--border`는 **1.36:1**이라 UI 경계 기준 3.0에 미달하므로 **장식 구분선 전용**이고 버튼·입력·토글 경계로 쓰면 안 된다. 이 시스템은 버튼을 채움 없이 테두리로 그리므로 어기면 버튼이 사라진다.

`text-primary`는 `bg-background` 위에서만 쓴다. 액센트의 천장을 카드가 아니라 **지면이 정하기 때문**이고(4.5:1 → L 0.575), 카드 위로 옮기면 천장이 L 0.555로 내려간다. **기계가 안 잡는다.** 카드 위의 레드는 버튼 fill·슬라이더 썸·좋아요 아이콘·포커스 링처럼 비텍스트 UI(3:1)로만 둔다.

지면을 바꾸면 보조색을 반드시 다시 푼다 — 지면에 종속이라 눈으로 맞추면 조용히 미달한다.

### 다크·서체 배선

라이트 단일 운영이다. `app/globals.css`의 custom dark variant는 OS 설정만으로 dark 유틸이 활성화되는 것을 막으려고 유지한다. 잔여 dark 클래스 개수로 이 선언의 필요를 판정하지 않는다.

서체 별칭의 실패 기준은 자기참조 모양이 아니라 **정의처가 없는가**다. localFont의 variable 정의까지 확인한다(R21). 과거 mono 자기참조는 code·pre·kbd 기본 폴백도 막았고 제거 후 복구됐다. 날짜를 다시 표시할 때는 서버·브라우저의 로케일과 타임존을 고정한다. 2026-07-20에 UTC/KST 차이로 하이드레이션 불일치를 관측했다.

### 파괴적 액션

복구 기능이 없어 클립 삭제는 확인 다이얼로그를 사용한다. “공유 링크가 끊긴다”는 설명은 공개 클립에만 맞는다. 탈퇴도 결과를 명시한다. 색상 차이는 확인 절차의 대체물이 아니다. design.md의 되돌리기 원칙을 이 화면에 적용하려면 실제 복구 경로가 먼저 있어야 한다.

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

검사 범위는 `scripts/design-check.mjs`를 읽는다. 문서에 금지돼 있다고 모두 자동 검사되는 것은 아니다. 과거 오탐·CSS 관측은 이관 기록과 R21·R23을 참고한다.

## 색인 경계

`app/robots.ts`·`app/sitemap.ts`는 이미 구현돼 있다. SEO 미착수 항목으로 남기지 않는다.

- sitemap은 공개 클립과 공개 클립 보유 큐레이터만 담는다. 프로필의 0클립 noindex 조건과 함께 유지한다.
- /me 하위는 noindex 헤더가 맡고 /api는 robots의 disallow 대상이다. 차단과 색인 제외를 같은 기능으로 취급하지 않는다.
- /explore는 서버 페이지지만 목록 조회는 클라이언트다. 서버 페이지라는 이유만으로 목록 첫 페이지가 서버 렌더됐다고 판단하지 않는다.
- sitemap은 공개 이후 새 URL을 반영하려고 시간 단위로 재생성한다. 파일 존재나 설정 확인은 실제 검색엔진 수집·색인의 성공 증거가 아니다.

## 남은 확인의 경계

실행 범위·순서는 plan.md에서만 관리한다. 여기의 제약은 자동 착수 신호가 아니다.

| 대상 | 재확인할 때 |
|---|---|
| 401과 익명 접근·캐시 정리 | 인증 경계 개선 시 위 401 경로부터 검토 |
| 응답 계층의 구속력 | plan의 응답 계층 작업을 재개할 때 실제 parse·타입 배선을 대조 |
| 스피너 중복 | 통합 작업을 열면 당시 파일 목록 대신 현재 사용처를 검색 |
| 배포 시크릿·cron | 배포 설정 변경 시 확인. cleanup 정상 호출도 삭제를 실행하므로 단순 읽기 검증으로 취급하지 않는다 |
| 디자인 원칙과 시험 예외 | 남은 design.md 정비에서 현재 채택값·시험 범위·기각 이력을 구분 |

[기술 관측 이관 기록](done/2026-09.md#research-evidence-history)은 이전 research의 재현 불가능한 세부 근거를 보존한다. 거기의 당시 처방을 현재 지시로 다시 가져오지 않는다.
