# 코드베이스 현황

> 마지막 업데이트: 2026-05-27 (현대화 Phase 1~4 완료 기준)

---

## 기술 스택

| 분류 | 기술 | 버전 |
|------|------|------|
| 프레임워크 | Next.js (App Router, Turbopack) | 16.2.6 |
| 런타임 | React / React-DOM | 19.2.6 |
| 언어 | TypeScript | 6.0.3 |
| 스타일링 | Tailwind CSS | 4.3.0 |
| 상태관리 | Zustand | ^4.4.4 |
| 서버 상태 | SWR + useSWRMutation | ^2.2.4 |
| HTTP | Axios | ^1.4.0 |
| 세션 | iron-session | ^8.0.1 |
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
│  ├─ auth/clean/route.ts     # 임시 유저 + 영상 삭제
│  ├─ session/route.ts        # GET(조회) POST(로그인) DELETE(로그아웃)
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
├─ useSession.ts              # SWR 기반 세션 훅
└─ swrProvider.tsx

libs/
├─ client/
│  ├─ user.ts                 # deleteTmpUserData()
│  └─ video.ts                # uploadVideoClip(), getVideoClipList(), removeVideoClip()
└─ server/
   ├─ auth.ts                 # SessionData 타입, sessionOptions (SESSION_SECRET 환경변수)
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
model User {
  id     Int     @id @default(autoincrement())
  userId String  @unique
  email  String  @unique
  name   String?
  video  Video[]
}

model Video {
  id       Int      @id @default(autoincrement())
  name     String
  createAt DateTime @default(now())
  startAt  Int      // 초 단위
  endAt    Int      // 초 단위
  videoUrl String
  userId   String
  user     User @relation(fields: [userId], references: [userId], onDelete: Cascade)
  @@index([userId])
}
```

---

## API 명세

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/session` | 세션 조회 |
| POST | `/api/session` | 로그인 (임시 유저 생성) |
| DELETE | `/api/session` | 로그아웃 |
| DELETE | `/api/auth/clean` | DB에서 유저 + 영상 전체 삭제 |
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
| `react-spinners` | peerDeps React 18까지만 선언 (런타임 이상 없음, 공식 업데이트 대기) |
| `app/components/player.tsx` | useEffect 의존성 경고 (exhaustive-deps) — 의도적 구조 |
| 전체 | `console.log` 다수 잔존 (프로덕션 빌드 시 `compiler.removeConsole`로 자동 제거) |
