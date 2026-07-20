# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> 디자인 시스템 구현(Phase D)은 완료되어 `done.md`로 이관. 상세 계획은 git 이력 참조(커밋 e435c98).

---

## 현재 범위 — "최소 데모 먼저"

> 결정(2026-06-10): 스파인 전체가 아니라 **A + J만 먼저 출하**해 "공유되는 클립 앱"을 빠르게 띄운다. 차별점 M(집계)·N(검색·AI)은 데모 배포 후 재결정.
>
> **진행 경과**: Phase U(2026-06-17) → SWR→React Query 전환(2026-06-23) → Phase A 백엔드·프론트 전체(~2026-06-29) → 공개 페이지 디자인 폴리시 D0~D6(2026-06-30). 전부 `done.md`.
> **현재**: Phase J 완료(2026-07-02) → `done.md`. `i`/`o`·`?` 도움말 완료, 저장은 이름 입력창 **Enter**로 확정(`S` 전역키 폐기), `1`–`9` 클립 로드는 범위 제외. J 파생 **편집 타임라인 인터랙션**, **API 에러 응답 계약 통일 + 저장/뮤테이션 실패 피드백**(커밋 `a964ccd`), **커스텀 플레이어 컨트롤**, **단축키 맥락 분리 + 시크 클램프 + 리드아웃**(브라우저 검증 포함 2026-07-20, 커밋 `1a36622`) 전부 완료 → `done.md`.
>
> **A+J 범위 종료.** 남은 건 아래 선택 항목뿐 — 데모 배포 후 M·N 재결정.

| 범위            | 내용                           | 비고                       |
| --------------- | ------------------------------ | -------------------------- |
| **Phase A**     | 공유 클립 페이지 + 기조 재설계 | ✅ 완료 → `done.md`        |
| **Phase J**     | 키보드 단축키                  | ✅ 완료 → `done.md` (`i`/`o`·`?`·Enter 저장. `S`·`1`–`9` 폐기) |
| M·N·I·H·F·C(풀) | **보류**                       | A·J 출하 후 재결정         |

---

## Phase P — 데모 배포 (2026-07-20 착수)

> A+J 완료 후 원래 목표("공유되는 클립 앱을 빠르게 띄운다") 실행. Vercel 프로젝트는 이미 존재(GitHub 연동).
> **선행 확인 완료**: `next build` 통과(12 라우트·경고 0). `metadataBase`는 **불필요** 판정 — OG 이미지가 `i.ytimg.com` 절대 URL이라 해당 경고 자체가 발생하지 않음(잔여 목록에서 삭제, rules R6).

### P-1 DB 마이그레이션 베이스라인 (선결정 ✅ 사용자 동의)

지금까지 `db push`로 관리해 `prisma/migrations/`가 없음 → 초기 마이그레이션을 **기존 스키마에서 생성**하고 배포에 연결한다.

**DB 결정(2026-07-20)**: 프로덕션 = 개발용과 **동일 Neon DB**("일단"). 테이블이 이미 존재하므로 **베이스라인 resolve 1회로 끝**나고, Vercel의 `migrate deploy`는 no-op으로 통과한다. 이후 스키마 변경만 `migrate dev`로 마이그레이션을 쌓는다.

- [x] `prisma migrate diff --from-empty --to-schema **prisma/schema.prisma** --script -o …` → `prisma/migrations/0_init/migration.sql` (5테이블 + `isPublic`/`videoId` 인덱스 포함). **Prisma 7에서 `--to-schema-datamodel` 폐기 → `--to-schema`**
- [x] `prisma migrate resolve --applied 0_init` → `migrate status` = "up to date"
- [x] `build` 스크립트를 `prisma migrate deploy && next build`로 변경
- [x] 로컬 회귀: `pnpm build` = "No pending migrations to apply"(의도한 no-op) + 컴파일 성공 · `lint` 무경고 · `test` 4/4

> **동일 DB의 대가(수용됨·추후 분리 가능)**: 데모와 로컬 개발이 데이터를 공유한다 → ① 개발 중 만든 테스트 클립이 `/explore`에 노출 ② 로그아웃=계정·클립 전체 삭제라 개발 중 로그아웃이 데모 데이터를 지움 ③ TTL cron(30일 비활성)이 개발 계정도 청소. 데모 품질이 문제되면 프로덕션 DB 분리 = `DATABASE_URL`만 교체(마이그레이션이 생겼으므로 빈 DB에 `deploy`가 자동 적용).

### P-2 환경변수 (Vercel Production)

- [ ] `DATABASE_URL` · `BETTER_AUTH_SECRET` · `CRON_SECRET` 등록
- [ ] `BETTER_AUTH_URL` · `NEXT_PUBLIC_APP_URL` = 배포 도메인 (**도메인 확정 후 기입**)

> ⚠️ `NEXT_PUBLIC_APP_URL` 누락 시 `lib/authClient.ts`의 폴백 `http://localhost:8080`이 먹어 **빌드는 성공하고 로그인만 조용히 실패**한다. 배포 후 1순위 확인 항목.

### P-3 배포 전 소소한 정합

- [x] `app/layout.tsx` `lang="en"` → `"ko"` (콘텐츠가 한국어 — 스크린리더 발음 오류)

### P-4 배포 후 스모크 테스트

- [ ] 익명 로그인 → 클립 저장 → 공개 토글 → `/clip/[id]` 타 브라우저(비로그인) 열람
- [ ] `/explore` 목록 노출 · OG 카드(카카오톡/트위터 공유) 확인
- [ ] `/api/cron/cleanup`이 `CRON_SECRET` 없이 401인지

### 범위 밖(배포 후 재결정)

루트 `openGraph` 기본값 + `/clip/[id]`에 `url`/`type`/`description`·twitter 카드 보강(현재 title+image뿐), `robots.txt`/`sitemap.ts`.

---

## 선택 잔여 (소규모 · 착수 미정)

| 항목 | 내용 |
|------|------|
| 공개 토글 성공 토스트 | `useToggleClipPublic`은 `onError`만 있고 성공 피드백 없음(링크 복사만 토스트) |
| `(public)` 라우트 그룹 | 로그아웃 방문자 레이아웃 분리 미적용 — 평범 라우트 유지 |
| 슬라이더 썸 포커스 + ←/→ 동시발화 엣지 | 필요 시 재개(YAGNI) |
| API **성공** 응답 형태 통일 | `{data}`/`{result}`/`{success:true}` 혼재 — 별도 큰 건 |

> **주의(플레이어 계열 작업 시)**: Player 순수 UI 유지(store 미참조). mute는 controlled prop 유지 — controls off라 우리 버튼 외 mute 변경 경로가 없어 desync 불가(YAGNI).

---

## 리스크 잔존 항목

| 항목             | 상태                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------- |
| eslint 9→10 보류 | `eslint-plugin-react`가 eslint 10 비호환(`context.getFilename` 제거) — 상류 지원 시 U-4 재개 |

> logout 순서 리스크는 A-1(로그아웃=세션종료 전환)으로 해소됨.

---

## Phase A — 공유 클립 + 기조 재설계 (완료)

> 백엔드(A-0~A-4)·프론트(A-0c·A-5~A-8) 전체 완료 → `done.md`. 세부 위치·결정은 그쪽 참조.
> **확정값(후속 Phase 전제)**: TTL 30일 비활성 · `/explore` 최신순(`id desc`) · 비활성 판정 = 최신 `Session.updatedAt` · 공개 기본값 `false`(opt-in) · 라우트 키 = DB `id`.

### 변경 금지 / 주의 (후속 작업에도 유효)

- `Player.tsx`는 순수 UI 유지 — `/clip/[id]`에서도 store 주입 없이 props로만.
- cascade(`onDelete: Cascade`) 유지 — durable은 TTL 쿼리 필터로 달성.
- 스타일은 디자인 시스템 계층 준수(하드코딩 hex 금지).

