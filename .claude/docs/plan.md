# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`
>
> 디자인 시스템 구현(Phase D)은 완료되어 `done.md`로 이관. 상세 계획은 git 이력 참조(커밋 e435c98).

---

## 현재 범위 (2026-06-10) — "최소 데모 먼저"

> 결정: 스파인 전체가 아니라 **A + J만 먼저 출하**해 "공유되는 클립 앱"을 빠르게 띄운다. 차별점인 M(집계)·N(검색·AI)은 데모 배포 후 다시 결정 → 그때 분해한다(지금 미분해).
>
> **갱신(2026-06-17)**: A/J 착수 전 **Phase U(의존성 업그레이드)를 선행**한다. 근거: 포트폴리오=최신 스택 어필 + 지금 스키마 작업이 Prisma 버전과 무관해 재작업 없음. 상세는 아래 Phase U.

| 범위               | 내용                          | 비고                       |
| ------------------ | ----------------------------- | -------------------------- |
| **Phase A**        | 공유 클립 페이지 + 기조 재설계 | 분해 완료, 바로 실행       |
| **Phase J**        | 키보드 단축키                 | 분해 완료, A 직후          |
| M·N·I·H·F·C(풀)    | **보류**                      | A·J 출하 후 재결정         |

**주의**: Phase A의 **A-0b(`videoId` 정규화)는 본래 M 선행 작업**이다. 비용이 작고(유틸 1개+백필) 나중 재백필을 피하므로 **유지 권장**하지만, 진짜 최소만 원하면 A-0b만 떼어 M과 함께 미룰 수 있다.

---

## 리스크 잔존 항목

| 항목                                            | 상태                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------ |
| `react-spinners` React 19 peerDep 경고          | 런타임 이상 없음, 공식 업데이트 대기                                                 |
| `prisma db push` 미실행                         | DATABASE_URL 설정 후 실행 필요                                                       |
| `logout` 순서 (`deleteTmpUserData` → `signOut`) | cascade 삭제 후 signOut 에러 가능 — **Phase A-1에서 로그아웃 삭제 제거로 해소 예정** |

---

## Phase U — 의존성 업그레이드 (A/J 선행)

> 결정(2026-06-17): 기능 전에 메이저 업그레이드 먼저. 규칙: `rules.md` R1(상위→하위 계층 순서)·R2(불확실 호환성은 진입 전 확인).
> 현황: 프레임워크(next/react/ts)는 이미 최신 메이저 → 패치만. 메이저 점프는 전부 라이브러리.

### U-0. 안전한 마이너/패치 일괄 + 베이스라인

- next 16.2.9, react/react-dom 19.2.7, @types/*, tailwind 4.3.1, postcss, axios 1.18, radix-ui 1.6, shadcn 4.11, lucide 1.18, better-auth 1.6.19, eslint-config-next 16.2.9.
- 검증: `pnpm build` + `pnpm lint` + dev 부팅. **이후 단계의 회귀 기준선.**

### U-1. zustand 4→5 (저위험)

- 대상: `videoStore.ts`, `systemStore.ts` (둘 다 단순 set, 셀렉터 동등성 미사용 → 안전).
- v5 TS 권장 형태 `create<T>()(...)` 커리드로 전환(필요 시). named import는 이미 충족.
- 검증: 구간 조정/저장/로드.

### U-2. react-player 2→3 (UI 고위험 — `player.tsx` 재작성)

- v3 변경점: `url`→`src`, `config.youtube.playerVars` 구조 변경, `onProgress`/`onDuration` 페이로드·`ref`/`seekTo` API 변경.
- 대상: `player.tsx` 전면 수정 — 구간 루프·duration 취득(`done.md` Phase 8 로직) 재이식.
- **진입 전 확인(R2)**: v3 정확한 API(`src`/`seekTo`/`onProgress` 시그니처).
- 검증: 실제 재생·구간 반복·시작 타임스탬프 (`/run` 또는 `/verify`).

### U-3. Prisma 5→7 스택 (백엔드 고위험 — 설정 재구성)

- 묶음: `prisma`·`@prisma/client`·`@prisma/adapter-neon` 7, `@neondatabase/serverless` 1 (상호 결합 → 한 번에).
- 작업: `prisma.config.ts` 신규(datasource `url` 이전), `driverAdapters` preview 제거(GA), `lib/db.ts` 어댑터 생성 API 갱신, generator output 변경 대응.
- **진입 전 확인(R2)**: ① `@prisma/adapter-neon@7` 생성자 시그니처 ② better-auth 1.6.x ↔ Prisma 7 client 호환 ③ generated client import 경로.
- 검증: `prisma validate` + `db push` + 익명 로그인 + 클립 CRUD. **(에디터 빨간 줄도 여기서 해소.)**

### U-4. eslint 9→10 (도구, 후순위)

- `eslint-plugin-react-hooks`/`react-compiler`의 eslint 10 peer 지원 확인 후.
- 검증: `pnpm lint`.

### U-5. react-spinners 0.13→0.17 (리스크 항목 해소)

- 리스크 표의 "React 19 peerDep 경고" 항목 정리.
- 검증: 스피너 표시.

### 구현 순서

```
U-0 → U-1 → U-2 → U-3 → (U-4, U-5)
각 단계 독립 커밋·검증 후 다음 (R2: 회귀 시 원인 국소화)
```

### 변경 금지 / 주의

- 한 커밋에 몰지 말 것 — 단계별 분리.
- `player.tsx` 순수 UI 원칙 유지(props만).
- U 완료 후 A-0부터 기능 재개.

### 체크리스트

- [ ] U-0: 마이너/패치 일괄 + build/lint/dev 베이스라인
- [ ] U-1: zustand 5 (스토어 2개)
- [ ] U-2: react-player 3 (`player.tsx` 재작성) + 재생 검증
- [ ] U-3: Prisma 7 스택 + `prisma.config.ts` + auth/CRUD 검증
- [ ] U-4: eslint 10 (플러그인 호환 확인)
- [ ] U-5: react-spinners 0.17

---

## Phase A — 공유 클립 페이지 + 기조 재설계

> 전략 근거: `product.md` Direction A + 운영 기조 결정(2026-06-02)
> **핵심**: A는 라우트 추가가 아니라 "익명 휘발 정책 재설계"가 본체다. 공유 URL이 살아있으려면 로그아웃 삭제를 TTL 정리로 바꾸고 공개 클립을 보존해야 한다.

### 선결정 항목 (구현 전 확정 필요)

| 항목             | 기본값 제안                           | 비고                                               |
| ---------------- | ------------------------------------- | -------------------------------------------------- |
| TTL 기간 N       | **30일 비활성**                       | 너무 짧으면 공유 직후 사라짐, 길면 용량 누적       |
| /explore 정렬    | **최신순(createAt desc)**             | 인기순은 `playCount` 필요(Phase I 연계) — 후속     |
| 비활성 판정 기준 | **최신 세션 `updatedAt` < now − N일** | `User`에 컬럼 추가 없이 better-auth `Session` 활용 |

---

### A-0. DB 스키마 변경 (`prisma/schema.prisma`)

```prisma
model Video {
  // ...기존 필드 (videoUrl은 표시·정확한 타임스탬프용으로 유지)
  isPublic Boolean @default(false)   // 공유 공개 여부
  videoId  String?                   // canonical 11자 YouTube ID (집계 키) — A-0b에서 백필
  @@index([isPublic])                // /explore 피드 조회용
  @@index([videoId])                 // Direction M 집계(GROUP BY) 및 중복 제거용
}
```

- `prisma migrate dev` (또는 `db push`) 1회
- **cascade는 그대로 둔다.** 공개 클립 durable은 "삭제 안 함"이 아니라 "공개 클립 보유 유저를 TTL 대상에서 제외"로 달성(A-3) → 스키마 변경 불필요.
- `videoId`는 nullable로 추가 후 백필(A-0b) → 백필 완료 뒤 NOT NULL 승격은 선택(M 본구현 시).

---

### A-0b. `videoId` 정규화 — Direction M 선행 전제 (`utils/youtube.ts`)

> 전략 근거: `product.md` Direction M — "데이터 인프라 + 정직한 시드". 같은 영상 집계를 위해 URL을 canonical ID로 통일. M의 UI와 무관하게 **지금** 데이터 위생상 넣는다.

**문제**: 현재 `videoUrl`을 통째로 저장 → 아래가 전부 다른 문자열로 쌓여 "같은 영상"으로 안 묶인다.

```
youtu.be/X
youtube.com/watch?v=X&t=10s
youtube.com/watch?v=X&list=...&si=...
youtube.com/embed/X · youtube.com/shorts/X · music.youtube.com/watch?v=X
```

**작업**:

- `extractVideoId(url: string): string | null` 유틸 — 위 형태(watch·youtu.be·embed·shorts·music, `t`/`list`/`si` 파라미터 포함)를 11자 ID로 정규화. 매칭 실패 시 `null`.
- 클립 생성 경로(`POST /api/video`)에서 저장 시 `videoId` 채움.
- **백필**: 기존 행에 대해 `videoUrl` → `extractVideoId` 일괄 갱신 스크립트 1회 실행.
- 단위 테스트: 위 URL 변형들이 같은 ID로 수렴하는지 검증.

**주의**: `videoUrl`은 제거하지 않는다(임베드 표시·정확한 시작 타임스탬프 보존). `videoId`는 *집계 키*로만 추가.

---

### A-1. 휘발 정책 전환 (`hooks/useSession.ts`)

- 로그아웃 플로우에서 `deleteTmpUserData()` 호출 **제거** → `signOut()`만 수행.
- 데이터는 세션이 끊겨도 보존(TTL이 정리). **잔존 리스크(logout 순서 에러) 동시 해소.**

---

### A-2. 명시적 회원탈퇴 (`features/auth/components/Header.tsx`)

- "내 데이터 삭제하고 탈퇴" 버튼 + 확인 다이얼로그.
- 기존 `/api/auth/clean`(`deleteTmpUserData`) **그대로 재사용** → 호출 후 `signOut`.
- 즉 기존 "로그아웃=삭제"를 "탈퇴=삭제 / 로그아웃=세션 종료"로 분리.

---

### A-3. TTL 정리 cron (`app/api/cron/cleanup/route.ts` + `vercel.json`)

```
삭제 대상 = isAnonymous=true
          AND 보유 Video 중 isPublic=true 없음   ← 공개 클립 durable 보장
          AND 최신 Session.updatedAt < now − 30일  ← 비활성
```

- Vercel Cron으로 1일 1회 호출, `CRON_SECRET` 헤더로 보호.
- 공개 클립을 가진 익명 계정은 정리에서 제외되어 공유 URL이 유지됨.

---

### A-4. 클립 GET API (`app/api/video/[id]/route.ts`)

- 현재 `DELETE`만 존재 → **`GET` 추가**: `isPublic=true`이거나 요청자가 소유자인 클립만 반환. 아니면 404.
- `/explore`용 목록: `app/api/video/public/route.ts` `GET` 신규 — `isPublic=true` 최신순 + 페이지네이션, 인증 불필요.

---

### A-5. 공개/비공개 토글 + 공유 링크 (`features/video/components/clipList.tsx`)

- 클립별 공개/비공개 토글 → `PATCH /api/video/[id]` (`isPublic` 갱신).
- **링크 복사 수정**: 현재 복사 링크는 메인 앱이 열림 → 실제 `/clip/[id]` URL을 복사하도록 변경.

---

### A-6. `/clip/[id]` 공유 페이지 (`app/clip/[id]/page.tsx`)

- 서버 컴포넌트에서 prisma로 클립 직접 조회(공개 아니면 404).
- `generateMetadata`로 OG 태그(제목·썸네일) 자동 처리 → SNS 미리보기.
- 해당 구간 자동 재생 — 기존 `features/video/components/Player.tsx`(순수 UI) 재사용.

---

### A-7. `/explore` 갤러리 (`app/explore/page.tsx`)

- 공개 클립 피드. Pinterest 스타일 그리드(최근 디자인과 결 일치), 스켈레톤 로딩, 썸네일 표시.
- `A-4`의 `/api/video/public` 소비, 최신순 + 페이지네이션.

---

### A-8. 개인정보처리방침 (`app/privacy/page.tsx`)

- 정적 페이지. 내용: 익명 운영(이메일·실명 미수집), 수집 항목(세션 IP/UA, 저장 클립), 공개 클립 보존, 보관기간(30일 비활성 정리), 파기(탈퇴 버튼), 제3자 제공 없음, 문의 `kth9193@gmail.com`.
- 푸터에 링크 노출.

---

### 구현 순서

```
A-0 (스키마: isPublic + videoId)
  ↓
A-0b (videoId 정규화 유틸 + 백필)   ← Direction M 선행 전제, 데이터 위생
  ↓
A-1 (로그아웃 삭제 제거) + A-2 (탈퇴 버튼) + A-3 (TTL cron)   ← 기조 재설계 묶음
  ↓
A-4 (GET API) + A-5 (토글/링크)
  ↓
A-6 (/clip/[id]) → A-7 (/explore)
  ↓
A-8 (/privacy)
```

### 변경 금지 / 주의

- `Player.tsx`는 순수 UI 유지 — `/clip/[id]`에서도 store 의존 주입 없이 props로만 사용.
- cascade(`onDelete: Cascade`)는 유지 — durable은 TTL 쿼리 필터로 달성.
- 스타일은 디자인 시스템 계층 준수(하드코딩 hex 금지) — 기존 규칙 동일.

### 체크리스트

- [ ] A-0: `Video.isPublic` + `videoId` + index 마이그레이션
- [ ] A-0b: `extractVideoId` 유틸 + `POST /api/video` 적용 + 기존 행 백필 + 테스트
- [ ] A-1: `useSession.ts` 로그아웃에서 삭제 호출 제거
- [ ] A-2: Header 탈퇴 버튼 + 확인 다이얼로그 (`/api/auth/clean` 재사용)
- [ ] A-3: `/api/cron/cleanup` + `vercel.json` + `CRON_SECRET`
- [ ] A-4: `GET /api/video/[id]` + `GET /api/video/public`
- [ ] A-5: 공개 토글 `PATCH` + 링크 복사를 `/clip/[id]`로 수정
- [ ] A-6: `/clip/[id]` + `generateMetadata` OG
- [ ] A-7: `/explore` 갤러리(스켈레톤·페이지네이션)
- [ ] A-8: `/privacy` 정적 페이지 + 푸터 링크

---

## Phase J — 키보드 퍼스트 인터랙션

> 전략 근거: `product.md` Direction J. **DB 변경 없음.** `react-hotkeys-hook` + 도움말 모달 1개. 난이도 ★.

### 단축키 매핑

| 키        | 동작                       | 연결 지점                              |
| --------- | -------------------------- | -------------------------------------- |
| `Space`   | 재생 / 정지                | `Player.tsx` 재생 상태 토글            |
| `[` / `]` | 현재 시점을 구간 시작 / 끝 | `videoStore.currentMin` / `currentMax` |
| `S`       | 현재 구간 클립 저장        | `useVideoControl.saveClip(name)`       |
| `1`–`9`   | n번째 저장 클립 로드       | `useVideoControl.loadClip(clip)`       |
| `?`       | 단축키 도움말 모달         | J-2                                    |

### J-0. 의존성

- `pnpm add react-hotkeys-hook`.

### J-1. 단축키 훅 배선 (`features/video/hooks/useKeyboardShortcuts.ts` 신규)

- `useHotkeys`로 위 매핑을 기존 `useVideoControl`/`videoStore`에 연결.
- 입력 필드(제목 input 등) 포커스 시 단축키 비활성 — `enableOnFormTags` off 유지.
- **재생/정지 주의**: 현재 `Player.tsx`는 순수 UI(store 미참조). `Space` 토글을 위해 `playing` 상태를 page/store 한 곳에만 최소 추가하고 Player에 prop으로 주입.

### J-2. 도움말 모달 (`features/video/components/ShortcutHelp.tsx` 신규)

- `?` 입력 시 단축키 목록 모달. shadcn `Dialog` 재사용, 디자인 시스템 계층 준수.

### J-3. (선택) 사용자 커스텀 바인딩 — 보류

- 기본값 고정으로 먼저 출하. localStorage 커스터마이즈는 데모엔 불필요 → 과도 구현 지양, 후속.

### 구현 순서

```
J-0 (설치) → J-1 (훅·배선, playing 상태 최소 추가) → J-2 (도움말 모달)
```

### 체크리스트

- [ ] J-0: `react-hotkeys-hook` 설치
- [ ] J-1: `useKeyboardShortcuts` + `playing` 상태 최소 추가 + 폼 포커스 가드
- [ ] J-2: `ShortcutHelp` 모달 (`?`)
