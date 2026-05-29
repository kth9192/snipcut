# 코드베이스 현황

> 마지막 업데이트: 2026-05-29 (Phase 8 완료 기준)

---

## 서비스 개요

**핵심 가치**: 유튜브 영상의 특정 구간을 저장하고 구간 반복 재생

쇼츠 개념이 생기기 전에 만들어진 서비스로, 사용자가 직접 원하는 구간을 잘라 반복 소비하는 방식 — 쇼츠의 원형이라 할 수 있다. 현재 리뉴얼은 이 기획을 쇼츠가 보편화된 지금 시점으로 현대화하는 것이 목표.

포트폴리오 공개 버전이므로 구글 계정 대신 익명 계정으로 운영된다.

### 사용자 플로우

```
1. 로그인       → 익명 계정 자동 생성 (better-auth anonymous)
2. URL 입력     → YouTube 영상 로드 (t= / start= / end= 쿼리 파라미터 지원)
3. 구간 조정    → 슬라이더로 시작/끝 시간 설정
4. 저장         → 클립으로 DB 저장 (name, startAt, endAt, videoUrl)
5. 클립 재생    → 저장된 클립 선택 시 해당 구간 반복 재생
6. 로그아웃     → 익명 계정 + 클립 전체 삭제 (cascade)
```

### 핵심 기능

| 기능 | 설명 |
|------|------|
| 구간 반복 | `onProgress`로 `currentMax` 도달 감지 → `seekTo(currentMin)` |
| URL 파싱 | `t=`, `start=`, `end=` 쿼리 파라미터를 구간 초기값으로 사용 |
| 클립 저장 | 제목 + 구간(startAt/endAt) + 원본 URL을 DB에 저장 |
| 클립 목록 | 저장된 클립 재생·링크 복사·삭제 |
| 익명 세션 | 로그인 → 임시 계정 생성 / 로그아웃 → 계정·클립 일괄 삭제 |

---

## 기술 스택

| 분류 | 기술 | 버전 |
|------|------|------|
| 프레임워크 | Next.js (App Router, Turbopack) | 16.2.6 |
| 런타임 | React / React-DOM | 19.2.6 |
| 언어 | TypeScript | 6.0.3 (target: ES2022) |
| 스타일링 | Tailwind CSS | 4.3.0 |
| 상태관리 | Zustand | ^4.4.4 |
| 서버 상태 | SWR | ^2.2.4 |
| HTTP | Axios | ^1.4.0 |
| 인증 | better-auth (anonymous 플러그인) | 1.6.11 |
| ORM | Prisma + @prisma/adapter-neon | ^5.10.2 |
| DB | NeonDB (PostgreSQL serverless) | ^0.9.0 |
| 영상 | react-player | ^2.16.1 |
| 슬라이더 | react-range | ^1.10.0 |
| 패키지 매니저 | pnpm | 11.1.2 |

---

## 디렉터리 구조

```
app/
├─ api/
│  ├─ auth/
│  │  ├─ [...all]/route.ts    # better-auth 핸들러 (로그인/로그아웃/세션)
│  │  └─ clean/route.ts       # 유저 DB 삭제 (Video cascade)
│  └─ video/
│     ├─ route.ts             # GET(목록) POST(저장)
│     └─ [id]/route.ts        # DELETE(삭제)
├─ components/
│  ├─ header.tsx              # 로그인/로그아웃 버튼
│  ├─ player.tsx              # ReactPlayer 래퍼 (구간 반복)
│  ├─ slider.tsx              # react-range 기반 시간 범위 선택
│  ├─ clipList.tsx            # 저장 클립 목록 (재생/복사/삭제)
│  └─ toast.tsx               # 복사 완료 알림
├─ interface/video.ts         # Video, VideoRequest 타입
├─ layout.tsx
├─ page.tsx                   # 메인 페이지
├─ useSession.ts              # better-auth 훅 래퍼 (CompatSession)
└─ swrProvider.tsx

libs/
├─ client/
│  ├─ authClient.ts           # better-auth 클라이언트 (signIn.anonymous, signOut)
│  ├─ user.ts                 # deleteTmpUserData()
│  └─ video.ts                # uploadVideoClip(), getVideoClipList(), removeVideoClip()
└─ server/
   ├─ auth.ts                 # better-auth 인스턴스 (anonymous 플러그인 + Prisma 어댑터)
   └─ client.ts               # Prisma + NeonDB 클라이언트

shared/
├─ instance.ts                # Axios 인스턴스 (baseURL: /api)
├─ utils.ts                   # 시간 포맷 유틸
└─ store/
   ├─ globalStore.ts          # Zustand: systemStore, videoStore, TimeRangeStore
   └─ hook/useAlert.ts        # Toast 1.5초 타이머
```

---

## DB 스키마

```prisma
// better-auth 관리 모델
model User {
  id          String    @id          // UUID
  name        String
  email       String?   @unique      // 익명 유저는 null 가능
  isAnonymous Boolean?
  sessions    Session[]
  accounts    Account[]
  video       Video[]
}

// 앱 모델
model Video {
  id       Int      @id @default(autoincrement())
  name     String
  createAt DateTime @default(now())
  startAt  Int
  endAt    Int
  videoUrl String
  userId   String
  user     User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId])
}
```

---

## API 명세

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET/POST | `/api/auth/[...all]` | better-auth 핸들러 (세션 조회/로그인/로그아웃 등) |
| DELETE | `/api/auth/clean` | DB에서 유저 삭제 (Video cascade) |
| GET | `/api/video` | 클립 목록 조회 |
| POST | `/api/video` | 클립 저장 |
| DELETE | `/api/video/[id]` | 클립 삭제 |

---

## 상태 관리 (Zustand)

| 스토어 | 주요 상태 |
|--------|-----------|
| `systemStore` | `toastVisible` |
| `videoStore` | `videoUrl`, `videoId`, `title`, `currentMin`, `currentMax` |
| `TimeRangeStore` | `rangeMin`, `rangeMax`, `fullLeng` |

---

## 잔여 이슈

| 위치 | 내용 |
|------|------|
| `react-spinners` | peerDeps React 18까지만 선언 (런타임 이상 없음) |
| `app/components/player.tsx` | 구간 루프 Phase 8에서 수정 완료 |
| DB | `prisma db push` 미실행 — DATABASE_URL 설정 후 필요 |

---

## Bulletproof React 구조 리팩토링 분석

> 분석 시점: 2026-05-28

### 현재 구조의 문제점

| 문제 | 위치 | 설명 |
|------|------|------|
| 도메인 혼재 | `app/components/` | auth(header), video(player, slider, clipList)가 한 폴더에 뒤섞임 |
| 로직 집중 | `app/page.tsx` | URL 파싱, 클립 저장, 상태 참조가 모두 한 파일에 집중 |
| 스토어 혼재 | `shared/store/globalStore.ts` | 서로 다른 도메인(system, video, timeRange) 스토어가 한 파일에 공존 |
| 타입 위치 부적절 | `app/interface/video.ts` | App Router 라우팅 폴더 내부에 타입이 위치 |
| 네이밍 불일치 | `libs/` | Bulletproof 표준 명칭은 `lib/` (단수) |

### 제안 구조

```
src/
├─ app/                           # Next.js App Router (라우팅만)
│  ├─ api/
│  │  ├─ auth/[...all]/route.ts
│  │  ├─ auth/clean/route.ts
│  │  └─ video/route.ts + [id]/route.ts
│  ├─ layout.tsx
│  ├─ page.tsx                    # 컴포넌트 조합만, 비즈니스 로직 제거
│  ├─ providers.tsx               # swrProvider 통합
│  ├─ globals.css
│  ├─ favicon.ico
│  └─ loading.tsx
│
├─ features/
│  ├─ auth/                       # 인증 피처
│  │  ├─ api/
│  │  │  ├─ authClient.ts         # better-auth 클라이언트
│  │  │  └─ user.ts               # deleteTmpUserData
│  │  ├─ components/
│  │  │  └─ Header.tsx
│  │  └─ hooks/
│  │     └─ useSession.ts
│  │
│  └─ video/                      # 영상 클리핑 피처
│     ├─ api/
│     │  └─ video.ts              # uploadVideoClip, getVideoClipList, removeVideoClip
│     ├─ components/
│     │  ├─ Player.tsx
│     │  ├─ Slider.tsx
│     │  └─ ClipList.tsx
│     ├─ stores/
│     │  ├─ videoStore.ts         # videoUrl, videoId, title, currentMin, currentMax
│     │  └─ timeRangeStore.ts     # rangeMin, rangeMax, fullLeng
│     └─ types/
│        └─ video.ts              # Video, VideoRequest 인터페이스
│
├─ components/                    # 앱 전역 공유 컴포넌트
│  └─ Toast.tsx
│
├─ lib/                           # 외부 라이브러리 설정 (server-only 포함)
│  ├─ auth.ts                     # better-auth 서버 인스턴스
│  ├─ db.ts                       # Prisma + NeonDB 클라이언트
│  └─ axios.ts                    # Axios 인스턴스 (baseURL: /api)
│
├─ stores/                        # 앱 전역 상태
│  └─ systemStore.ts              # toastVisible
│
├─ hooks/                         # 앱 전역 공유 훅
│  └─ useAlert.ts
│
├─ types/                         # 앱 전역 공유 타입
│  └─ next-auth.d.ts
│
└─ utils/                         # 앱 전역 유틸
   └─ utils.ts                    # formatTime
```

### 파일 이동 매핑

| 현재 위치 | 이동 위치 | 비고 |
|-----------|-----------|------|
| `app/components/header.tsx` | `src/features/auth/components/Header.tsx` | |
| `app/useSession.ts` | `src/features/auth/hooks/useSession.ts` | |
| `libs/client/authClient.ts` | `src/features/auth/api/authClient.ts` | |
| `libs/client/user.ts` | `src/features/auth/api/user.ts` | |
| `app/components/player.tsx` | `src/features/video/components/Player.tsx` | |
| `app/components/slider.tsx` | `src/features/video/components/Slider.tsx` | |
| `app/components/clipList.tsx` | `src/features/video/components/ClipList.tsx` | |
| `libs/client/video.ts` | `src/features/video/api/video.ts` | |
| `app/interface/video.ts` | `src/features/video/types/video.ts` | |
| `shared/store/globalStore.ts` (videoStore, TimeRangeStore) | `src/features/video/stores/` | 파일 분리 |
| `shared/store/globalStore.ts` (globalStore) | `src/stores/systemStore.ts` | |
| `shared/store/hook/useAlert.ts` | `src/hooks/useAlert.ts` | |
| `app/components/toast.tsx` | `src/components/Toast.tsx` | |
| `shared/instance.ts` | `src/lib/axios.ts` | |
| `shared/utils.ts` | `src/utils/utils.ts` | |
| `libs/server/auth.ts` | `src/lib/auth.ts` | |
| `libs/server/client.ts` | `src/lib/db.ts` | |
| `app/swrProvider.tsx` | `src/app/providers.tsx` | |
| `types/next-auth.d.ts` | `src/types/next-auth.d.ts` | |

### 핵심 결정사항

1. **`src/` 도입**: Next.js는 `src/app/` 구조를 공식 지원. 현재 루트의 `app/`을 `src/app/`으로 이동.
2. **피처 식별**: `auth`(인증)와 `video`(영상 클리핑) 두 피처로 분리. 두 피처는 서로 import 금지.
3. **globalStore 분해**: 도메인별로 3개 파일로 분리 (systemStore, videoStore, timeRangeStore).
4. **`libs/` → `lib/`**: Bulletproof 표준 명칭으로 변경, client/server 폴더 구분 제거.
5. **`page.tsx` 역할 축소**: 비즈니스 로직을 features로 이동, page는 컴포넌트 조합만.
6. **tsconfig paths 업데이트 필요**: `@/` alias가 `src/`를 바라보도록 수정.
