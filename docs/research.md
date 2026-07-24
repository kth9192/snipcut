# 코드베이스 현황

> 마지막 업데이트: 2026-06-30 (Phase U·A + 공개 페이지 디자인 폴리시 완료 기준)
> 완료 이력은 `done.md`, 진행 계획은 `plan.md`.

---

## 서비스 개요

**핵심 가치**: 유튜브 영상의 특정 구간을 저장하고 구간 반복 재생 + 공개 클립 공유·발견.

쇼츠 개념이 생기기 전에 만들어진 서비스로, 사용자가 직접 원하는 구간을 잘라 반복 소비하는 방식 — 쇼츠의 원형이라 할 수 있다. 현재 리뉴얼은 이 기획을 쇼츠가 보편화된 지금 시점으로 현대화하는 것이 목표. 브랜드명은 **Snipcut**.

포트폴리오 공개 버전이므로 구글 계정 대신 익명 계정으로 운영된다.

### 사용자 플로우

```
1. 로그인       → 익명 계정 자동 생성 (better-auth anonymous)
2. URL 입력     → YouTube 영상 로드 (t= / start= / end= 쿼리 파라미터 지원)
3. 구간 조정    → 슬라이더로 시작/끝 시간 설정
4. 저장         → 클립으로 DB 저장 (name, startAt, endAt, videoUrl, videoId)
5. 클립 재생    → 저장된 클립 선택 시 해당 구간 반복 재생
6. 공유         → 공개 토글(또는 링크 복사 시 publish-on-share) → /clip/[id] 공유
7. 로그아웃     → 세션만 종료(데이터 보존). 계정·클립 삭제는 명시적 "탈퇴"로만
```

> **휘발 정책 재설계(Phase A)**: 로그아웃=삭제는 폐기됐다. 익명 계정·클립은 보존되고, **30일 비활성 + 공개 클립 없음**인 익명 계정만 TTL cron이 정리한다. 공개 클립 보유 계정은 durable. 영구 삭제는 명시적 **탈퇴**(`withdraw`)로만. 근거: `product.md` 운영 기조 결정.

### 핵심 기능

| 기능 | 설명 |
|------|------|
| 구간 반복 | react-player 3에서 `currentTime` 폴링(250ms)으로 `currentMax` 도달 감지 → 시작점 seek (U-2) |
| URL 파싱 | `extractVideoId`로 canonical 11자 `videoId` 추출(youtu.be·watch·shorts·nocookie 호스트 지원) |
| 클립 저장 | 제목 + 구간(startAt/endAt) + 원본 URL + `videoId`를 DB에 저장 |
| 클립 목록 | 저장 클립 재생·공개 토글·링크 복사(publish-on-share)·삭제 |
| 공유 페이지 | `/clip/[id]` 공개 클립 정규 상세(서버 렌더 + OG 메타) |
| 공개 갤러리 | `/explore` 최신순 무한쿼리 + "더 보기" 버튼 |
| 익명 세션 | 로그인 → 임시 계정 / 로그아웃 → 세션만 종료 / 탈퇴 → 계정·클립 삭제 |

---

## 기술 스택

| 분류 | 기술 | 버전 |
|------|------|------|
| 프레임워크 | Next.js (App Router, Turbopack) | 16.2.9 |
| 런타임 | React / React-DOM | 19.2.7 |
| 언어 | TypeScript | 6.0.3 (target: ES2022) |
| 스타일링 | Tailwind CSS | 4.3.1 |
| 상태관리 | Zustand | 5.0.14 |
| 서버 상태 | **@tanstack/react-query** | 5.101.0 |
| HTTP | Axios | 1.18.0 |
| 인증 | better-auth (anonymous 플러그인) | 1.6.19 |
| ORM | Prisma + @prisma/adapter-neon | 7.8.0 |
| DB | NeonDB (PostgreSQL serverless) / @neondatabase/serverless | 1.1.0 |
| 영상 | react-player | 3.4.0 |
| 슬라이더 | react-range | 1.8.14 |
| 아이콘 | lucide-react | 1.18.0 |
| UI 프리미티브 | radix-ui / shadcn | 1.6.0 / cli 4 |
| 테스트 | vitest | 4.1.9 |
| 린터 | ESLint 9 flat config + eslint-plugin-react-hooks | 9.39.4 |
| 패키지 매니저 | pnpm | — |

> **SWR → React Query 전환 완료**(커밋 `d4036e4`). 서버 상태는 전부 `@tanstack/react-query`.
> **React Compiler 비활성**: `babel-plugin-react-compiler`가 devDeps에 있으나 켜지 않음 — better-auth `useSession`과 훅 순서 충돌(memory: `react-compiler-better-auth-incompat`, `rules.md` R3).
> **ESLint 10 보류**: `eslint-plugin-react`가 eslint 10 비호환(U-4).

---

## 인증·세션 전략

better-auth **stateful 세션**(DB `Session` row + 쿠키) 채택 — stateless JWT 아님. 익명 데모라 access/refresh token 회전이 애초에 불필요한 구조다.

- **갱신**: sliding expiration(`updateAge`/`expiresAt`)으로 서버가 활동 중 세션을 자동 연장 → **클라이언트 refresh token 로직 불필요**(서버가 투명하게 처리).
- **취소**: `Session` row 삭제로 즉시 무효화(탈퇴·cron 정리). stateless JWT의 "취소 불가 → 단기 토큰 → refresh 필요" 문제 자체가 없음.
- **익명 특성**: 만료된 익명 세션은 재인증할 자격증명이 없음 → 재로그인은 갱신이 아니라 **빈 새 계정 생성**. 그래서 401은 "복구" 대상이 아니라 "종료"가 맞다.
- **401 처리(구현 완료 2026-07-02)**: `lib/axios.ts` response 인터셉터 한 곳에서 토스트 + `authClient.signOut()`으로 수렴 → UI가 로그아웃 상태로 자연 복귀. 가드: `Promise.reject` 재던짐 · `/auth/*` 제외 · 병렬 dedupe 플래그. 상세 `done.md`.
- **axios 유지(fetch 미채택)**: 401 인터셉터를 전송 계층 한 곳에 두려는 게 주 근거. axios가 비-2xx 자동 throw(→RQ 에러 인식)·JSON 파싱·인터셉터를 무료 제공(fetch면 셋 다 수동 재구현). 규모상 fetch로도 가능하나(의존성 절감) 동작·검증된 얇은 계층 교체는 이득 0·회귀 리스크라 유지(YAGNI). 대안: RQ `QueryCache onError`.

> **설계 근거(면접용)**: "익명 클립 데모라 stateless JWT 대신 better-auth stateful 세션(sliding expiration)을 택했다. 세션 연장은 서버가 자동 처리하므로 클라이언트 refresh token 로직이 불필요하고, 401은 세션 완전 만료/취소라는 예외 상황이라 단일 response 인터셉터에서 로그아웃 처리로 수렴시켰다."

---

## 디렉터리 구조

```
app/
├─ api/
│  ├─ auth/
│  │  ├─ [...all]/route.ts    # better-auth 핸들러 (로그인/로그아웃/세션)
│  │  └─ clean/route.ts       # 유저 DB 삭제 (Video cascade) — 탈퇴
│  ├─ cron/
│  │  └─ cleanup/route.ts     # TTL 정리 cron (Bearer CRON_SECRET, 30일 비활성)
│  └─ video/
│     ├─ route.ts             # GET(내 목록) POST(저장, videoId 채움)
│     ├─ [id]/route.ts        # GET(공개만) PATCH(isPublic) DELETE(소유권)
│     └─ public/route.ts      # GET 공개 목록 (커서 페이지네이션·최신순)
├─ clip/[id]/
│  ├─ page.tsx                # 공개 클립 정규 상세 (서버) + generateMetadata OG
│  └─ not-found.tsx           # 클립 전용 not-found (EmptyState 재사용)
├─ explore/page.tsx           # 공개 갤러리 (useInfiniteQuery + 더보기)
├─ privacy/page.tsx           # 개인정보처리방침 (정적 서버)
├─ globals.css                # CSS 변수(:root), @theme inline 브리지, @layer base
├─ queryProvider.tsx          # React Query Provider (구 swrProvider)
├─ layout.tsx                 # gnb·footer·GlobalToast 마운트, Pretendard 폰트
├─ not-found.tsx              # 루트 not-found (EmptyState)
├─ loading.tsx
├─ icon.svg                   # 파비콘 (file convention)
└─ page.tsx                   # 메인 워크스페이스 (UI 상태만, 비즈니스 로직 없음)

features/
├─ auth/
│  └─ api/user.ts             # deleteTmpUserData() — 탈퇴 시 계정 삭제 호출
└─ video/
   ├─ api/video.ts            # videoKeys 키팩토리 + RQ 훅(아래 표)
   ├─ components/
   │  ├─ player.tsx           # react-player 3 래퍼 (currentTime 폴링 구간 반복) — 순수 UI
   │  ├─ slider.tsx           # react-range 기반 시간 범위 선택
   │  ├─ clipList.tsx         # 내 저장 클립 목록 (Clip 렌더)
   │  ├─ clip.tsx             # 클립 1건 (공개 Switch·복사·삭제, 인라인 뮤테이션)
   │  ├─ clipViewer.tsx       # /clip/[id] 클라 래퍼 (Player 재사용)
   │  ├─ clipCard.tsx         # /explore 갤러리 카드 (썸네일·길이 배지·hover)
   │  └─ gridSkeleton.tsx     # explore 로딩 스켈레톤
   ├─ hooks/
   │  ├─ useVideoControl.ts   # setVideo(url)·handleDuration·loadClip·saveClip
   │  └─ useCopyToast.tsx     # 클립보드 복사 + showToast 공통 훅
   ├─ stores/videoStore.ts    # videoId·videoUrl·title·currentMin·currentMax·fullLeng
   ├─ types/video.ts          # Video, VideoRequest 타입
   └─ utils/time.ts           # convertSliderFormat·convertIndicatorFormat·minuteTickFormatter

lib/
├─ auth.ts                    # better-auth 서버 인스턴스 (anonymous + Prisma 어댑터)
├─ authClient.ts              # better-auth 클라이언트 인스턴스
├─ db.ts                      # Prisma + NeonDB 클라이언트 (PrismaNeon)
├─ axios.ts                   # Axios 인스턴스 (baseURL: /api) — 401 인터셉터: 세션만료→토스트+signOut (인증·세션 전략)
├─ youtube.ts                 # extractVideoId(url), thumbnailUrl(videoId)
└─ utils.ts                   # cn() — shadcn 전용

stores/systemStore.ts         # toastVisible, toastMsg / showToast·hideToast·reset
hooks/
├─ useAlert.ts                # Toast 1.5초 자동소멸 타이머
└─ useSession.ts              # 세션 훅 — login·logout·withdraw 노출

components/
├─ ui/                        # shadcn 자동 생성 (button, switch, alert-dialog 등)
├─ gnb.tsx                    # 전역 헤더 (브랜드·둘러보기·로그인/로그아웃/탈퇴) — 구 Header
├─ footer.tsx                 # 전역 푸터 (쿨다크 토큰)
├─ brandMark.tsx              # 인라인 SVG 로고 마크
├─ Toast.tsx                  # 토스트 표시 컴포넌트 (props)
├─ globalToast.tsx            # useAlert + Toast 래퍼 (layout 1회 마운트)
└─ emptyState.tsx             # 빈/에러/not-found 공통 컴포넌트
```

> **구조 변화**: 인증 헤더 `features/auth/components/Header.tsx` → 앱 전역 `components/gnb.tsx`로 승격(브랜딩·둘러보기·탈퇴 포함). `features/auth/components/`는 더 이상 없음.

---

## DB 스키마

```prisma
// relationMode = "prisma" (DB FK 없이 앱 레벨 관계)

// better-auth core
model User {
  id, name, email?(@unique), emailVerified, image?, createdAt, updatedAt,
  isAnonymous?  // 익명 유저 식별 (TTL 정리 조건)
  description?  // 공개 프로필 bio (A안: 앱 공개-프로필 필드를 User에 · memory: profile-fields-on-user)
  sessions Session[]  accounts Account[]  video Video[]
}
model Session {
  id, expiresAt, token(@unique), createdAt, updatedAt,
  ipAddress?, userAgent?,  // 처리방침 고지 대상 + TTL 비활성 판정(updatedAt)
  userId  @@index([userId])
}
model Account { ... }       // better-auth
model Verification { ... }  // better-auth

// app model
model Video {
  id        Int      @id @default(autoincrement())
  videoId   String?            // canonical 11자, nullable (플레이리스트/비유튜브 허용)
  name      String
  createAt  DateTime @default(now())   // ⚠ 스키마·타입 모두 createAt (오타 아님, 일치)
  startAt   Int
  endAt     Int
  videoUrl  String
  userId    String
  isPublic  Boolean  @default(false)   // opt-in 공개
  user      User @relation(..., onDelete: Cascade)
  @@index([userId]) @@index([isPublic]) @@index([videoId])
}
```

> **범위 제약**: 플레이리스트/비유튜브 = 범위 외 → `videoId` nullable + 컴포넌트 폴백, 능동 차단 안 함(memory: `playlist-out-of-scope`).

---

## API 명세

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET/POST | `/api/auth/[...all]` | better-auth 핸들러 (세션·로그인·로그아웃) |
| DELETE | `/api/auth/clean` | 유저 DB 삭제 (Video cascade) — 탈퇴 |
| GET | `/api/video` | 내 클립 목록 |
| POST | `/api/video` | 클립 저장 (`extractVideoId`로 `videoId` 채움) |
| GET | `/api/video/[id]` | 공개 클립 단건 (`isPublic:true`만, 아니면 404) |
| PATCH | `/api/video/[id]` | `isPublic` 토글 (인증 + 소유권) |
| DELETE | `/api/video/[id]` | 클립 삭제 (인증 + 소유권) |
| GET | `/api/video/public` | 공개 목록 (커서 페이지네이션·최신순) |
| GET | `/api/cron/cleanup` | TTL 정리 (Bearer `CRON_SECRET`, 30일 비활성·공개 없는 익명 계정) |

### React Query 훅 (`features/video/api/video.ts`)

`videoKeys = { all, list(), publicList() }` 키 팩토리 + axios 전송 계층(모듈 비공개).

| 훅 | 종류 | 용도 |
|----|------|------|
| `useVideoClipList` | `useQuery` | 내 클립 목록 |
| `useUploadClip` | `useMutation` | 저장 → `list` 무효화 |
| `useRemoveClip` | `useMutation` | 삭제 → `list` 무효화 |
| `useToggleClipPublic` | `useMutation` | 공개 토글 → `list` 무효화 |
| `usePublicClipList` | `useInfiniteQuery` | `/explore` 갤러리 (서버 `nextCursor:null` → RQ `undefined` 매핑) |

---

## 상태 관리 (Zustand)

| 스토어 | 상태 | 액션 |
|--------|------|------|
| `systemStore` | `toastVisible`, `toastMsg`(ReactNode) | `showToast(msg)`, `hideToast()`, `reset()` |
| `videoStore` | `videoId?`, `videoUrl`, `title`, `currentMin`, `currentMax`, `fullLeng` | 각 setter + `reset()` |

> `videoStore`가 영상 상태 단일 진실 공급원. `Player`는 store 미참조(순수 UI, props만). Toast는 `showToast`로 전역 호출(D0) → `GlobalToast`가 `layout.tsx`에 1회 마운트.

---

## 스타일 시스템

shadcn 3계층 구조를 준수한다.

```
globals.css :root { --primary: ... }                ← 1단계: CSS 변수 (유일한 색 정의 위치)
@theme inline { --color-primary: var(--primary) }    ← Tailwind 브리지
Tailwind class: bg-primary / text-primary            ← 2단계: 시맨틱 클래스
shadcn variant: <Button variant="default">           ← 3단계: 컴포넌트 변형
```

- **팔레트**: 중립 표면 쿨톤(oklch hue 255), 카드 화이트, 레드 액센트(`--primary`) 유지, `--radius` 1rem.
- **푸터 토큰**: `--footer`/`--footer-foreground`(쿨다크) 신설 → `bg-footer`.
- **다크모드**: 라이트 전용(P1 확정) — `.dark` 변형 없음.
- **폰트**: Pretendard 자가호스팅(`next/font/local`, variable woff2 `app/fonts/`), 한·영 단일 패밀리(weight로 위계). `font-heading` = `var(--font-sans)`(서체 차별 아님).

색 변경은 반드시 1단계(`:root` CSS 변수)에서만. 하드코딩 hex·비시스템 Tailwind 클래스 금지.

---

## 잔여 이슈 / 백로그

| 위치 | 내용 |
|------|------|
| ESLint | 9→10 보류: `eslint-plugin-react`가 eslint 10 비호환(`context.getFilename` 제거) |
| 배포 | `BETTER_AUTH_SECRET` 미설정 시 재시작마다 세션 무효화 / `CRON_SECRET` 필요 |
| `/explore` | 첫 페이지 서버 렌더(SEO) 미적용 — MVP 이후 |
| 업로더 표시 | 공개 갤러리 신원 노출은 프라이버시 기조와 충돌 → 제외(후속 동의 UX 필요) |
