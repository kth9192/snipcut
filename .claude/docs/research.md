# 코드베이스 현황

> 마지막 업데이트: 2026-05-27 (Phase 6~7 완료 기준)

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
| `app/components/player.tsx` | 구간 루프 버그 — Phase 8에서 수정 예정 |
| DB | `prisma db push` 미실행 — DATABASE_URL 설정 후 필요 |
