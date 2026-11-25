# Snipcut

> **유튜브에서 좋아하는 구간만**

유튜브 영상의 특정 구간을 잘라 저장하고, 구간을 반복 재생·공유하는 도구.

사용자가 직접 원하는 구간을 잘라 반복 소비하는 방식 — 쇼츠가 대중화되기 전, 같은 소비 패턴을 구현했던 프로젝트다. 포트폴리오 공개 버전이므로 익명 계정으로 운영된다. ("Snipcut"은 독자 브랜드명이며 유튜브/Google과 무관하다.)

클립은 영상 파일이 아니라 **원본의 어느 구간인지를 가리키는 표시**다. 다운로드·재인코딩 수행 안함.

## 데모

https://snipcut-app.vercel.app/

## 화면

| 경로 | 역할 |
|---|---|
| `/` | YouTube URL을 넣고 구간을 잘라 저장하는 도구 |
| `/explore` | 공개 클립을 둘러보는 그리드 — 최신순·오래된 순·인기순, 제목 검색 |
| `/clip/[id]` | 공개 클립 상세. 공유 URL이 도착하는 곳이고 다음 클립으로 이어진다 |
| `/me/clips` | 내 클립 — 정렬·공개 여부 필터·제목 검색, 같은 원본으로 새로 자르기 |
| `/me/bookmarked` · `/me/liked` | 북마크·좋아요한 클립 — 정렬·제목 검색 |
| `/curator/[id]` | 한 사람이 고른 공개 클립 모음 |

## 핵심 기능

1. **가입없이 바로 시작** — 구글 로그인과 별개로 가입 없이 사용 가능. 처음 저장하는 순간 익명 계정이 생기고 그대로 저장된다. 원하면 구글 계정을 연결해 클립을 그대로 옮기고, 브라우저를 바꿔도 이어 쓴다
2. **구간 자르기** — URL 입력(타임스탬프 링크 지원) → 슬라이더나 키보드로 시작·끝을 잡아 저장. 편집기에서 `?`를 누르면 단축키 목록이 뜬다
3. **반복 재생&다시 찾기** — 저장한 클립을 고르면 그 구간만 반복 재생. 내 클립·북마크·좋아요 목록에서 정렬·검색으로 찾는다
4. **공유·발견** — 클립을 공개로 바꾸면 `/clip/[id]` 공유 페이지(OG 미리보기)와 `/explore`에 노출된다. 작성자 이름에서 그 사람의 다른 클립으로 이어진다
5. **로그아웃·탈퇴** — 구글 계정: 로그아웃(세션만 종료, 데이터 유지) 또는 탈퇴 / 익명: 「나가기」 하나(= 탈퇴, 계정·클립 전체 삭제)

> 익명 계정엔 로그아웃이 없다. 쿠키가 유일한 식별자라 되돌릴 수 없고(재로그인하면 **새 계정**이 된다), 그러면 남은 클립을 본인이 지울 수도 없기 때문이다.

## 설계에서 고른 것

결정 경위와 기각한 안은 [`docs/product.md`](docs/product.md)에 있다.

- **익명이 기본이다** — 개인정보를 먼저 요구하지 않고 실제로 써 보게 한다. 구글 연결은 기기를 넘나들고 싶은 사람의 선택이고, 연결하면 익명 계정의 클립을 그대로 가져간다.
- **클립은 다시 편집하지 않는다** — 다르게 자르고 싶으면 같은 원본으로 새로 자른다. 비용이 아니라 제품 성격으로 정했다.
- **홈은 클립을 만드는 화면으로 둔다** — 홈을 추천 피드로 바꾸는 안을 검토했지만, 공개 클립도 결국 홈에서 만들어지므로 그대로 뒀다.
- **비활성 익명 계정은 정리한다** — 30일 동안 세션이 없고 공개 클립도 없는 익명 계정을 매일 지운다(Vercel Cron). 공개 클립이 있으면 남겨서 공유 링크가 끊기지 않게 한다.
- **유튜브 공식 기능만 쓴다** — 임베드처럼 유튜브가 공식으로 제공하는 기능만 쓰고, 비공식 스크래핑이 필요한 기능은 넣지 않는다.

## 기술 스택

| 분류 | 기술 |
|------|------|
| 프레임워크 | Next.js 16 / React 19 |
| 언어 | TypeScript 6 |
| 스타일링 | Tailwind CSS 4 |
| 상태관리 | Zustand / TanStack Query |
| 인증 | better-auth (anonymous + Google) |
| DB | Prisma + NeonDB (PostgreSQL) |
| 영상 | react-player |
| 배포 | Vercel |
| 패키지 매니저 | pnpm |

## 로컬 실행

### 환경변수

`.env`에 넣는다. 앱(Next.js)은 `.env.local`도 읽지만, Prisma CLI는 `prisma.config.ts`에서 `.env`만 읽으므로 아래 마이그레이션까지 하려면 `.env`에 있어야 한다. `vercel env pull`로 받으면 민감한 값이 `[SENSITIVE]`로 가려져 들어오니 실제 값으로 바꾼다. 둘 다 `.gitignore`에 들어 있다.

| 변수 | 필요 | 설명 |
|---|---|---|
| `DATABASE_URL` | 필수 | PostgreSQL 연결 문자열 |
| `BETTER_AUTH_SECRET` | 필수 | 세션 서명 키 |
| `GOOGLE_CLIENT_ID` · `GOOGLE_CLIENT_SECRET` | 구글 연결을 쓸 때 | Google OAuth 클라이언트 |
| `NEXT_PUBLIC_APP_URL` | 선택 | 앱의 절대 주소. 없으면 `http://localhost:8080` |
| `CRON_SECRET` | 정리 크론을 부를 때 | `/api/cron/cleanup` 호출 인증 |

### 명령

```bash
pnpm install
```

```bash
pnpm prisma migrate deploy
```

```bash
pnpm dev
```

`pnpm dev`는 http://localhost:8080 에서 뜬다. 커밋 전 검사는 `pnpm check`(tsc·eslint·테스트)다.

E2E는 `pnpm e2e`다. Docker Desktop이 떠 있어야 하고, 처음 한 번 `pnpm exec playwright install chromium`으로 브라우저를 받는다. 운영 DB가 아니라 `e2e/compose.yml`의 로컬 DB를 띄워 쓰고, 끝나면 내린다.

> ⚠️ **마이그레이션과 시드 스크립트는 `DATABASE_URL`이 가리키는 DB에 쓴다.** `pnpm prisma migrate deploy`는 스키마를 바꾸고, `npx tsx scripts/seed-content.ts`는 공개 클립을 넣는다. 운영 DB를 가리키는 상태라면 실행 전에 확인한다. `pnpm build`는 Vercel Production 빌드에서만 마이그레이션을 돌리고, 로컬과 Preview에서는 건너뛴다(`scripts/migrate-deploy.mjs`).

## 품질 장치

규칙을 문서에만 적어 두지 않고 검사 스크립트가 막게 했다.

- **빌드 전 검사** — `pnpm build`가 마이그레이션(Production만) → eslint → `design-check` → 테스트 → `next build` 순으로 돌고, 하나라도 실패하면 배포되지 않는다.
- **`scripts/design-check.mjs`** — 금지 패턴·OG 팔레트·공통 UI 규약 같은 디자인 규칙을 코드에서 검사한다.
- **문서 검사** — `scripts/docs-check.mjs`·`scripts/doc-review-check.mjs`가 Claude Code 훅으로 돌며, 코드를 바꿀 때 관련 문서·규칙을 확인했는지, 바뀐 설명을 다시 검토했는지 확인한다.

## 문서

| 문서 | 내용 |
|---|---|
| [`docs/product.md`](docs/product.md) | 제품 방향·범위, 기각한 안 |
| [`docs/research.md`](docs/research.md) | 기술 기준과 확인된 제약 |
| [`docs/plan.md`](docs/plan.md) | 진행 중인 작업과 보류 항목 |
| [`docs/done.md`](docs/done.md) | 완료 이력 — 검증 결과·외부 관측·결정 경위 |
| [`docs/rules.md`](docs/rules.md) | 재발 방지 기록 |
| [`AGENTS.md`](AGENTS.md) | 이 저장소에서 AI 에이전트와 함께 일하는 방식 |
