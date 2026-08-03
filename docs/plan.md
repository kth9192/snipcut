# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> **불변 제약**(모든 후속 작업에 유효): `Player.tsx` 순수 UI 유지(store 미참조, props만) · cascade(`onDelete: Cascade`) 유지 · 하드코딩 hex 금지(디자인 시스템 계층). 현재 값·근거는 `research.md`.

---

## 🎯 지금 할 일 — 한눈에

> **Phase G 종료**(2026-08-03) → `done.md`. **활성 작업 없음 — 다음 방향 결정이 먼저다.**
> (이 표가 유일한 진입점 — 상세는 아래 해당 섹션)

| 상태 | 항목 | 남은 내용 |
|------|------|-----------|
| ❓ **결정 필요** | **다음 방향** | G 종료로 개발 항목이 비었다. 기본 탐색(정렬·검색·필터) → M(집계) → N(시맨틱) 순이 유력하나 착수 미정 |
| 🧹 정리 | **dead code** | `time.ts` 미사용 export 2건 · 미사용 의존성 3건. 짧고 독립적이라 언제든 |
| ⚠️ **배포 격차** | **`dev` → `main` 병합** | dev가 main보다 **21커밋 앞섬**. cron fail-closed 가드를 포함한 Phase G 전체가 프로덕션에 없다. PR만 만들면 됨 |
| 🐛 소규모 | 플레이리스트 URL 썸네일 깨짐 · 루트 `og:image` 없음 · `convertIndicatorFormat` 자릿수 | 각각 별건 분리 |
| ❓ 미결정 | **좋아요 도입** | 여부 + TTL 제약(익명 정리로 카운트 감소) 처리 방식 |
| 📦 보류 | 기본 탐색 → M(집계) → N(시맨틱) · `(public)` 라우트그룹 · 슬라이더 엣지 · eslint 9→10 | 착수 미정 |

**범위 상태**: A(공유 클립)·J(단축키)·P(배포)·**G(큐레이터 프로필)** 종료. M·N·I·H·F·C 재평가 대기. 경위는 `done.md`.

---

## 🏁 Phase G — 종료 (2026-08-03)

큐레이터 프로필(발견 통로) 전 단계 완료 → **선결정·경위·잔재 처분 전부 `done.md`**. 유지 규칙 2건만 여기 남긴다:

- `additionalFields`엔 **공개-표시 필드만**. 다른 관심사(비공개 설정·분석)면 별도 테이블(B 전환선)
- 프로필 데이터가 또 필요하면 **API를 되살리지 말 것** — 서버 컴포넌트 직접 조회가 유일한 읽기 경로다(`_count` 때문). `research.md` 「프로필엔 API가 없다」

**다음 방향은 미정** — M·N·I·H·F·C 재평가 필요. M(집계)·N(시맨틱)은 G가 토대이나 기본 탐색이 선행이다(아래 📦 보류).

---

## 🧹 잔여 dead code (별건, 착수 미정)

- [ ] `features/video/utils/time.ts`의 **`minuteTickFormatter`·`generateRandomNumber` 호출자 0** — 삭제 후보
  - G-1a에서 `generateRandomNumber`를 **의도적으로 재사용하지 않았다**(시간 포맷 모듈·video 피처라 위치가 틀렸고, `lib/auth.ts`가 video에 의존하게 됨). 여전히 호출자 0이므로 예정대로 삭제
- [ ] **미사용 의존성 3건** — `date-fns`·`@tabler/icons-react`·`classnames`(각각 `Intl.DateTimeFormat`·lucide·`cn`으로 대체됨). 위 dead export와 한 커밋으로

---

## 🔒 열림 — 검증·소규모 (별건)

**cron 인증** — ✅ **동작 확인 완료** (2026-08-03) / ⚠️ fail-closed 가드는 아직 미배포

- [x] `CRON_SECRET`이 Vercel Production에 설정됨 (대시보드 확인)
- [x] **실제 호출 검증** — 프로덕션에 정상 시크릿으로 요청 → `200 {"deleted":0,"cutoff":"2026-07-04T00:45:12.311Z"}`. 라우트·시크릿·DB 접근 3단 전부 확인. `cutoff`가 정확히 30일 전이라 `INACTIVE_DAYS` 계산도 정상(`deleted:0`은 조건 대상이 없다는 뜻이지 실패가 아니다)
- [x] 401 판정 로직은 `test/cron-auth.test.ts` 6케이스로 커버(헤더 없음·스킴·대소문자·공백·빈 시크릿·`Bearer undefined`)
- [ ] **`dev` → `main` 병합** ← 실질 잔여 항목

**남은 이유**: `lib/cron-help.ts`(fail-closed)는 `dev`까지만 올라가 있고 `origin/main`엔 없다. 프로덕션 라우트는 아직 `authorization !== \`Bearer ${process.env.CRON_SECRET}\`` 직접 비교라, **시크릿이 비면 기대값이 리터럴 `"Bearer undefined"`가 되어 그 문자열만으로 `deleteMany`가 열린다**(`test/cron-auth.test.ts`가 회귀 방지로 박아둔 케이스).

지금은 시크릿이 있어 **실제 위험이 없다.** 다만 안전이 *환경변수 존재*에만 걸려 있어, 키 회전 중 공백·환경 이전 시 그 순간 열린다. Vercel Cron은 **프로덕션 배포에서만** 돌므로 preview/브랜치엔 해당 없음.

> ⚠️ 확인용으로 `Bearer undefined`를 프로덕션에 보내지 말 것 — 뚫려 있으면 그 호출 자체가 계정·클립을 cascade 삭제한다.
> 💡 Hobby 플랜은 로그 보존이 짧아 지난 실행 이력을 못 본다. 판정은 위처럼 **정상 시크릿 직접 호출**이 가장 확실하다(cron이 어차피 매일 하는 일이라 추가 위험 없음).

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
