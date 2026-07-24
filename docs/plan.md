# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> 디자인 시스템 구현(Phase D)은 완료되어 `done.md`로 이관. 상세 계획은 git 이력 참조(커밋 e435c98).

---

## 🎯 지금 할 일 — 한눈에

> **활성 = Phase G / G-3.** 아래 3건이면 G-3 종료. 나머지는 전부 대기·보류.
> (이 표가 유일한 진입점 — 각 항목 상세는 해당 섹션에서)

| 상태 | 항목 | 남은 내용 | 섹션 |
|------|------|-----------|------|
| ▶️ **활성** | **G-3** 도착지 프로필 | 클립 수(서버 count) · 유저 없음→`notFound` · `generateMetadata` OG(+0클립 noindex) | Phase G |
| ⏭️ 다음 | **G-4** 통로 연결 | ClipCard·ClipViewer 작성자 링크 + `/clip/[id]` OG 작성자명 | Phase G |
| ⏭️ 다음 | **G-5** bio 편집 경로 | `additionalFields`+`inferAdditionalFields`+`/settings` bio 폼 | Phase G |
| 💤 대기 | **G-1a** 기본 닉네임 자동생성 | `generateName` + 테스트 유저 정리 [나중에] | Phase G |
| ❓ 미결정 | **좋아요 도입** | 도입 여부 + TTL 제약(익명 정리로 카운트 감소) 처리 방식 | V-3 |
| 🔒 검증 | **cron 인증** | 헤더 없이 401 확인 + `CRON_SECRET` Vercel 반영 확인 | Phase P 잔여 |
| 🐛 소규모 | 루트 `og:image` 없음 · `convertIndicatorFormat` 자릿수 | 각각 별건 분리 | 배포 UX 잔여 |
| 📦 보류 | 기본 탐색 → M(집계) → N(시맨틱) · `(public)` 라우트그룹 · 슬라이더 엣지 · eslint 9→10 | 착수 미정 | V-3 / 선택 잔여 / 리스크 |

---

## 📖 현재 범위 — "최소 데모 먼저" (배경)

> 결정(2026-06-10): 스파인 전체가 아니라 **A + J만 먼저 출하**해 "공유되는 클립 앱"을 빠르게 띄운다. 차별점 M(집계)·N(검색·AI)은 데모 배포 후 재결정.
>
> **진행 경과**: Phase U(2026-06-17) → SWR→React Query 전환(2026-06-23) → Phase A 백엔드·프론트 전체(~2026-06-29) → 공개 페이지 디자인 폴리시 D0~D6(2026-06-30). 전부 `done.md`.
> **현재**: Phase J 완료(2026-07-02) → `done.md`. `i`/`o`·`?` 도움말 완료, 저장은 이름 입력창 **Enter**로 확정(`S` 전역키 폐기), `1`–`9` 클립 로드는 범위 제외. J 파생 **편집 타임라인 인터랙션**, **API 에러 응답 계약 통일 + 저장/뮤테이션 실패 피드백**(커밋 `a964ccd`), **커스텀 플레이어 컨트롤**, **단축키 맥락 분리 + 시크 클램프 + 리드아웃**(브라우저 검증 포함 2026-07-20, 커밋 `1a36622`) 전부 완료 → `done.md`.
> **Phase P 데모 배포 완료(2026-07-20)** — Vercel 기본 도메인, 정상 작동 확인 → `done.md`.
>
> **A+J+P 범위 종료.** 남은 건 아래 선택 항목뿐 — **M·N 재결정 시점**.

| 범위            | 내용                           | 비고                       |
| --------------- | ------------------------------ | -------------------------- |
| **Phase A**     | 공유 클립 페이지 + 기조 재설계 | ✅ 완료 → `done.md`        |
| **Phase J**     | 키보드 단축키                  | ✅ 완료 → `done.md` (`i`/`o`·`?`·Enter 저장. `S`·`1`–`9` 폐기) |
| **Phase P**     | 데모 배포 (Vercel)             | ✅ 완료 → `done.md` (스모크 2/3, cron 401만 잔여) |
| **G**           | 큐레이터 프로필(작성자 표시)   | 🔜 **다음 유력** — V-3에서 실사용이 지목 |
| M·N·I·H·F·C(풀) | **보류**                       | G 이후 재평가 (M·N은 G가 토대) |

---

## 🔒 Phase P 잔여 — cron 인증 검증 (열림 2건 · 배포는 완료 2026-07-20)

> P-1~P-3 및 스모크 2/3 완료 → `done.md`. 아래 1건만 남음.

- [ ] `/api/cron/cleanup`을 `Authorization` 헤더 없이 호출 → 401 확인
- [ ] **같이 확인**: `CRON_SECRET`이 Vercel에 실제로 들어갔는지. [route.ts:11-15](app/api/cron/cleanup/route.ts#L11-L15)는 `Bearer ${process.env.CRON_SECRET}`와 **문자열 비교**라, 변수가 비면 기대값이 리터럴 `"Bearer undefined"`가 된다 → 헤더 없는 요청은 401이지만 `Bearer undefined`를 보내면 **삭제 API가 열린다**. 즉 "헤더 없이 401" 테스트만으로는 안전이 증명되지 않음.
- [x] **fail-closed 가드 적용(2026-07-20)** — `isAuthorizedCron()`(`lib/cron-help.ts`)으로 분리. `!secret`이면 비교 전에 즉시 거부 → 시크릿 미설정 시 `"Bearer undefined"`로도 뚫리지 않음. vitest 6건 추가

> ⚠️ **진단 시 `Bearer undefined`로 찔러보지 말 것** — 뚫려 있으면 그 호출 자체가 `deleteMany`를 실행해 계정·클립이 cascade 삭제된다. 확인은 대시보드에서, 프로브는 헤더 없음/임의 값으로만.
> **취약 실재 확인**: 옛 인라인 비교를 재현해 대조 → `oldCheck("Bearer undefined", undefined) === true`. 가정이 아니라 실제로 열려 있던 게 맞았음.

---

## 📖 V-3 진단 — 콘텐츠·기능 깊이 부족 (배경 서사 + 미결정 1건: 좋아요)

> **사용자 진단(2026-07-20)**: 디자인 밀도가 아니라 **콘텐츠가 부족**한 것. "보여주는 것만 구현해서" 만들다 만 느낌이 든다. 두 갈래로 짚음 —
> ① 목록이 늘어나면 **탐색 기능**이 필요하다 ② **클립이 담는 정보**가 더 있어야 한다(좋아요, 올린 사람 등).
>
> **이게 곧 M·N 재결정의 답이다.** 보류해둔 차별점 중 무엇을 먼저 할지 사용자 실사용이 골라준 셈.

### 문서와의 대조 — 이미 예측돼 있던 항목

`product.md`가 Direction A 착수 시점에 **정확히 이 결과를 예고**해뒀다:

> "Direction A의 /explore는 프로필 없이는 **'누가 올린 클립인지 모르는 피드'**가 된다. A를 구현한 직후 자연스러운 다음 단계." — `product.md` Direction G

즉 "올린 사람이 누구인지" = **Direction G(큐레이터 프로필)**이고, 문서상 이미 "A 직후"로 지목돼 있었다. 배포 후 실사용이 이를 독립적으로 확인했으므로 **G의 우선순위는 M·N보다 앞선다**(M·N은 G가 깔려야 의미가 붙음).

### 갈래 ① 탐색 (목록 증가 대비)

현재 `/explore`는 **최신순(`id desc`) 커서 페이지네이션 하나뿐** — 정렬·검색·필터가 전무.

- [ ] 기본 탐색부터: 정렬(최신/인기) · 제목 검색 · 길이/영상 단위 필터
- [ ] 그 다음이 **Direction N**(`pgvector` 시맨틱 검색·AI 큐레이션). N은 북극성이지 1보 아님 — 기본 탐색 없이 N부터 가면 토대가 빈다
- [ ] **Direction M**(같은 `videoId` 클립 집계 히트맵)은 클립 수가 쌓여야 그림이 나옴 → G·좋아요 이후

### 갈래 ② 클립 정보 밀도

현재 모델: `name`·`videoUrl`·`videoId`·`startAt`·`endAt`·`createAt`·`isPublic`. 뷰어(`clipViewer.tsx`)는 제목 + `구간 · 길이` + 링크복사 + 플레이어 + explore 버튼이 전부.

| 항목 | 문서 위치 | DB 변경 | 비고 |
|------|-----------|---------|------|
| **올린 사람** | Direction G(기존) | `User.nickname`·`User.isPublic` | 익명 계정에 `name` 필드는 **이미 있으나 UI 미노출**. `/curator/[id]` 프로필까지 갈지는 별도 결정 |
| **좋아요** | **문서에 없음 — 신규** | `Like` 모델 신규(user×clip 유니크) | 아래 제약 확인 필요 |
| 원본 영상 링크 | 없음 | 불필요 | `videoUrl` 보유 — 즉시 가능한 최소 개선 |
| 생성 시각 | 없음 | 불필요 | `createAt` 보유 — 즉시 가능 |
| 설명·태그 | Direction N 전제 | `Video`에 컬럼 추가 | 시맨틱 검색의 임베딩 소스이기도 함 |

> ⚠️ **좋아요의 익명 계정 제약(착수 전 확인)**: 익명 유저에도 `id`가 있어 1인 1좋아요 dedup은 성립한다. 다만 ① 다른 기기에서 같은 익명 계정 재접근 불가(G와 동일 한계) ② **TTL cron이 30일 비활성 익명 유저를 삭제**하는데, 공개 클립 보유자만 제외 대상이라 *좋아요만 누른* 유저는 정리되고 cascade로 **좋아요 수가 시간이 지나며 줄어든다.** 카운트를 비정규화 컬럼으로 들고 갈지, TTL 제외 조건에 "좋아요 보유"를 추가할지 결정 필요.

### 즉시 가능한 것 vs 결정이 필요한 것

- [x] **즉시(마이그레이션 없음)**: 뷰어에 원본 유튜브 링크 + 생성 시각 표시 → 완료 `done.md`
- [x] **결정됨(2026-07-21)**: G = 발견 통로. `/curator/[id]` 도착지 포함, 팔로우 그래프 제외. 공개 클립=자동 노출(마이그레이션 0), 닉네임은 GNB 설정 → 아래 **Phase G** 참조
- [ ] **결정 필요**: 좋아요 도입 여부 + 위 TTL 제약 처리 방식
- [ ] **후순위**: 기본 탐색 → M(집계) → N(시맨틱 검색)

> **주의**: `Player.tsx` 순수 UI 유지 원칙과 디자인 시스템 계층 준수(하드코딩 hex 금지)는 여기서도 유효.

---

## ▶️ Phase G — 큐레이터 프로필 (발견 통로) — **활성** (G-1b·G-2 ✅, G-3 3건 잔여)

> 근거·재정의: `product.md` Direction G(발견 통로). V-3 실사용 진단의 답.
> **범위 한 줄**: 작성자를 "표시"가 아니라 **탭 가능한 발견 통로**로 심는다 — 공유 표면에 정체성 → `/curator/[id]` 도착지 → 큐레이터의 다른 클립.

### 선결정 (locked 2026-07-21)

- ✅ **프로필 노출** = **유저 행이 있으면 자동**(노출 플래그 없음). `User.isPublic` 없음 → **마이그레이션 0**(`name`만 사용). ※ 기준이 "공개 클립 보유"였다가 2026-07-24 "유저 존재"로 개정 → 아래 **도착지** 참조.
- ✅ **닉네임 설정** = 별도 `/settings` 편집 페이지(닉네임 폼, better-auth `updateUser`). GNB엔 `/settings` 진입 링크만.
- ✅ **도착지** = `/curator/[id]`. 라우트 키 = better-auth `user.id`. **404 기준(2026-07-24 개정)** = **유저 행이 없을 때만**. 공개 클립 0은 404가 아니라 **빈 상태 UI + `noindex`**.
  - ⛔ **폐기된 규칙 = "공개 클립 0이면 404"**. ① **깜빡임** — 클립을 전부 비공개/삭제하면 URL이 죽고 다시 공개하면 부활. 공유된 작성자 링크·북마크의 생사가 콘텐츠 개수에 매달린다. ② **실익 없음** — 작성자 링크는 공개 클립 표면(G-4 카드·뷰어)에만 붙으므로 링크를 타고 온 프로필은 항상 클립 ≥1이고, cuid는 추측·열거 불가라 0-클립 프로필엔 도달 경로 자체가 없다.
  - 🔒 **durable 경계는 TTL이 이미 정해뒀다** — `cleanup`이 `video:{none:{isPublic:true}}` + 30일 비활성 익명 유저의 **행 자체를 삭제**([route.ts:21-27](app/api/cron/cleanup/route.ts#L21-L27)). 그래서 "프로필 영구 존재"는 애초에 불가능하고, **정리된 뒤의 404**가 자연스러운 의미가 된다. TTL 조건은 **건드리지 않는다**(풀면 익명 행이 무한 적재).
- ⛔ **제외** = 팔로우·알림·좋아요(YAGNI + 익명 제약이 어차피 막음).
- ✅ **아바타** = 이니셜 원형(닉네임 첫 글자 + `user.id` 해시 배경색). 결정론적, 외부 의존·저장소 0. 컴포넌트 `components/curatorAvatar.tsx`(GNB 선반영, G-4에서 카드·뷰어·프로필 재사용).
- ✅ **앱 공개-프로필 필드 위치**(locked 2026-07-23) = 별도 `Profile` 테이블 없이 better-auth `User`에 직접(**A안**). bio·links 등 공개-표시 필드는 `name`·`image`와 같은 관심사라 User에 응집. **다른 관심사**(비공개 설정·분석 등) 필드가 오면 그때 별도 테이블로(B 전환선). 서브에이전트 A/B 변론 후 채택. 상세 memory `profile-fields-on-user`.
- ✅ **닉네임 정체성**(2026-07-21 변경) = 생성 시 `generateName`으로 **구별되는 기본 닉네임 자동생성** + 사용자가 G-1에서 임의 변경. 표시 표면은 `user.name`을 그대로 읽음 → **표시-시점 fallback 헬퍼 불필요**. **근거**: 테스트 유저 전량 삭제 예정이라 기존 `"Anonymous"` 잔여 행 문제 없음 → 생성-시점 방식이 깔끔·충분(앞선 표시-헬퍼안 폐기).
- 🎁 TTL cron은 이미 공개 클립 보유자 제외 → owner 보존에 추가 작업 없음.

### 선행 검증 (R6 — 착수 전 도구로 확인, 가정 금지)

- [x] **확인됨(2026-07-21)**: 익명 생성 시 닉네임 설정 **없음** — `anonymous()` 무옵션이라 **모든 익명 유저 `name = "Anonymous"` 리터럴 고정**(`anonymous/index.mjs:46` `generateName?.() || "Anonymous"`). → 미설정 fallback **필수 확정**.
- [x] **해소됨(R6)** — 익명 세션 `updateUser({name})` 동작 확인 완료. G-1b 브라우저 검증(2026-07-21)에서 저장·GNB 즉시반영·영속까지 입증 → 별도 확인 불필요.

### 체크리스트 (R4 — ✅는 방향, 구현 판정은 코드와 대조)

- [x] **G-1b 닉네임 편집** — `/settings` 페이지 닉네임 폼: `updateUser({name})` + `useSession` refetch 즉시 갱신, 빈값·길이(2~20자)·Enter 저장. GNB는 `/settings` 진입 링크(`CuratorAvatar` + 닉네임/"닉네임 설정"). **브라우저 검증 완료(2026-07-21)** — 저장 후 새로고침 없이 GNB 즉시 반영·토스트·영속 확인. 파일: `app/settings/page.tsx`·`features/auth/components/nicknameForm.tsx`·`components/curatorAvatar.tsx`·`components/gnb.tsx`·`hooks/useSession.ts`
- [ ] **G-1a 기본 닉네임 자동생성** — auth `generateName`으로 구별 기본 닉네임(예: `큐레이터-{짧은난수}`) + 기존 테스트 유저 정리. [나중에]
- [x] **G-2 작성자 API** — 공개 목록(`/api/video/public`)·단일 클립(`clip/[id]` 조회)에 `include:{user:{select:{id,name}}}`. 공개 전용 타입 `PublicClip extends Video`(+`ClipAuthor`) 신설 → `Video`는 내 클립·토글용으로 유지. **실서버 검증 완료(2026-07-21)** — `/api/video/public` 응답에 `user{id,name}` 확인. 소비처(ClipCard·ClipViewer) prop 상향은 G-4
- [ ] **G-3 도착지 프로필** — 데이터·헤더·bio ✅ / **아래 3건만 잔여**

  **▶ 남은 것 (이게 전부 — 셋은 한 덩어리):**
  - [ ] **클립 수** 헤더에 표시 — `clips?.length`는 무한쿼리에서 **로드된 페이지 합계**(첫 20개)라 카운트로 쓸 수 없다 → `/api/curator/[id]`에 서버 count 추가(`_count.video where isPublic`)
  - [ ] **유저 없음 → `notFound`** — API 404(유저 행 없음)일 때만. **공개 클립 0은 빈 상태 UI**("아직 공개한 클립이 없어요"). 현재 `<div>불러오기 실패</div>` 자리를 대체. 기준 개정 근거는 위 선결정 **도착지**
  - [ ] **`generateMetadata` OG** — 작성자명·클립 수 + **클립 0이면 `robots:{index:false}`**(빈 프로필 색인 방지는 404가 아니라 noindex로)
  - [ ] ⚠️ **왜 한 덩어리인가** — 지금 페이지가 `"use client"`라 클라이언트 `notFound()`는 초기 HTTP 응답이 200(크롤러엔 404가 아님)이고 `generateMetadata`도 서버 컴포넌트가 전제. → **서버 페이지에서 프로필+count 조회 → 판정 → 클라이언트 자식에 전달**로 함께 리팩터

  **✅ 완료 기록 (판정은 코드 대조 — R4):**
  - 데이터: `GET /api/curator/[id]`(`findUnique`+`select`) · `CuratorProfile` DTO+zod(`parseCuratorProfile`) · `useCuratorProfile` · 목록은 `/api/video/public`에 `userId` 필터 확장(`usePublicClipList(userId?)`)
  - 헤더: 닉네임(`h1`) · 이니셜 아바타(`CuratorAvatar`, 임시 `<Image>`서 교체→empty-src 해소) · bio(`<p>` null 조건부) · 공개 클립 그리드 렌더(`ol`+`ClipCard`)
  - bio DB(2026-07-23): `User.description` + 마이그레이션 `add_user_description`(Phase G 첫 마이그레이션) + select. 회귀 R7(nullable select→`null`→zod `.nullish()`). ⚠️ 편집 경로 없어 값은 항상 `null`
  - 규약: URL 키=`User.id` · `curator` 네이밍 통일 · PII/email 차단(memory `curator-profile-email-handling`, `curator-profile-url-identifier`)
- [ ] **G-4 통로 연결** — ClipCard·ClipViewer에 작성자(→`/curator/[id]` 링크) + 이니셜 원형 아바타(첫 글자+id 해시색). `/clip/[id]` OG description에 작성자명 포함(공유 시 정체성 동행)
- [ ] **G-5 bio 편집 경로** — 서버 `user.additionalFields.description`(`required:false`) + 클라 `inferAdditionalFields<typeof auth>()` + `/settings` bio 폼(닉네임 폼 패턴 재사용, 길이 제한). 이게 있어야 bio 값이 채워짐(현재 항상 `null`). ⚠️ **가드레일**: `additionalFields`엔 **공개-표시 필드만** — 다른 관심사 오면 별도 테이블(B 전환선, memory `profile-fields-on-user`)

### 선행조건·리스크

- **순서**: 선행검증 → G-1 → G-2 → G-3 → G-4. G-1이 G-4 표시의 전제(닉네임 없으면 fallback 라벨 도배), G-3 도착지가 있어야 G-4 링크가 통로가 됨.
- `Player.tsx` 순수 UI 유지·하드코딩 hex 금지(디자인 시스템 계층) — 기존 원칙 유효.
- `userId`가 URL 노출되나 익명 cuid(비-PII) → 수용.

---

## 🐛 배포 검증 UX 결함 — 열림 2건 (V-1·V-2 본체는 완료 → `done.md`)

- [ ] **루트 `og:image` 없음** — 홈·`/explore` 공유 시 이미지 없는 카드. 1200×630 정적 에셋이 필요해 이번 범위에서 제외.
- [ ] **`convertIndicatorFormat` 자릿수 불일치** — `0:33 ~ 02:35`처럼 분 자리 zero-pad가 들쭉날쭉(60초 미만은 `0:SS`, 이상은 `MM:SS`). OG description에 그대로 노출됨. 고치면 편집 리드아웃·클립 목록 표시가 함께 바뀌므로(검증 완료 구역) 별건으로 분리.

> `robots.txt`/`sitemap.ts`는 여전히 범위 밖.

---

## 📦 선택 잔여 (보류 · 착수 미정)

| 항목 | 내용 |
|------|------|
| `(public)` 라우트 그룹 | 로그아웃 방문자 레이아웃 분리 미적용 — 평범 라우트 유지 |
| 슬라이더 썸 포커스 + ←/→ 동시발화 엣지 | 필요 시 재개(YAGNI) |

> **주의(플레이어 계열 작업 시)**: Player 순수 UI 유지(store 미참조). mute는 controlled prop 유지 — controls off라 우리 버튼 외 mute 변경 경로가 없어 desync 불가(YAGNI).

---

## 📦 리스크 잔존 (보류)

| 항목             | 상태                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------- |
| eslint 9→10 보류 | `eslint-plugin-react`가 eslint 10 비호환(`context.getFilename` 제거) — 상류 지원 시 U-4 재개 |

> logout 순서 리스크는 A-1(로그아웃=세션종료 전환)으로 해소됨.

---

## ✅ Phase A — 공유 클립 + 기조 재설계 (완료 · 참고용 제약 보관)

> 백엔드(A-0~A-4)·프론트(A-0c·A-5~A-8) 전체 완료 → `done.md`. 세부 위치·결정은 그쪽 참조.
> **확정값(후속 Phase 전제)**: TTL 30일 비활성 · `/explore` 최신순(`id desc`) · 비활성 판정 = 최신 `Session.updatedAt` · 공개 기본값 `false`(opt-in) · 라우트 키 = DB `id`.

### 변경 금지 / 주의 (후속 작업에도 유효)

- `Player.tsx`는 순수 UI 유지 — `/clip/[id]`에서도 store 주입 없이 props로만.
- cascade(`onDelete: Cascade`) 유지 — durable은 TTL 쿼리 필터로 달성.
- 스타일은 디자인 시스템 계층 준수(하드코딩 hex 금지).

