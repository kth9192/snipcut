# 코드베이스 현황

> 마지막 업데이트: 2026-05-29 (Phase 12 완료 기준)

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
| 린터 | ESLint 9 flat config + eslint-plugin-react-compiler | — |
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
├─ swrProvider.tsx
├─ loading.tsx
├─ layout.tsx
└─ page.tsx                   # UI 상태(name, isFocused, ref)만 유지, 비즈니스 로직 없음

features/
├─ auth/
│  ├─ api/
│  │  └─ user.ts              # deleteTmpUserData() — 로그아웃 시 익명 계정 삭제
│  └─ components/
│     └─ Header.tsx           # 로그인/로그아웃 버튼
└─ video/
   ├─ api/
   │  └─ video.ts             # uploadVideoClip(), useVideoClipList() (SWR), removeVideoClip()
   ├─ components/
   │  ├─ Player.tsx           # ReactPlayer 래퍼 (구간 반복) — 순수 UI, store 참조 없음
   │  ├─ Slider.tsx           # react-range 기반 시간 범위 선택
   │  └─ ClipList.tsx         # 저장 클립 목록 (재생/복사/삭제)
   ├─ hooks/
   │  └─ useVideoControl.ts   # setVideo(url), handleDuration(dur), loadClip(clip), saveClip(name)
   ├─ stores/
   │  └─ videoStore.ts        # videoUrl, videoId, title, currentMin, currentMax, fullLeng
   └─ types/
      └─ video.ts             # Video, VideoRequest 타입

lib/
├─ auth.ts                    # better-auth 서버 인스턴스 (anonymous + Prisma 어댑터)
├─ authClient.ts              # better-auth 클라이언트 인스턴스 (auth.ts의 클라이언트 대칭)
├─ db.ts                      # Prisma + NeonDB 클라이언트
└─ axios.ts                   # Axios 인스턴스 (baseURL: /api)

stores/
└─ systemStore.ts             # toastVisible

hooks/
├─ useAlert.ts                # Toast 1.5초 타이머
└─ useSession.ts              # 세션 상태 훅 — 서비스 전체 공유 (CompatSession)

components/
└─ Toast.tsx                  # 복사 완료 알림

utils/
└─ utils.ts                   # formatTime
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
| DELETE | `/api/video/[id]` | 클립 삭제 (userId 소유권 검증) |

---

## 상태 관리 (Zustand)

| 스토어 | 주요 상태 |
|--------|-----------|
| `systemStore` | `toastVisible` |
| `videoStore` | `videoUrl`, `videoId`, `title`, `currentMin`, `currentMax`, `fullLeng` |

---

## 잔여 이슈

| 위치 | 내용 |
|------|------|
| `react-spinners` | peerDeps React 18까지만 선언 (런타임 이상 없음) |
| DB | `prisma db push` 미실행 — DATABASE_URL 설정 후 필요 |
| `useSession.ts` | `logout` 순서: cascade 삭제 후 `signOut` 에러 가능 — DB 연결 후 확인 필요 |
| 배포 환경 | `BETTER_AUTH_SECRET` 미설정 시 재시작마다 세션 무효화 |
