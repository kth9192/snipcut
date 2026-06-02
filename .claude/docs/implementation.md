# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md` | 디자인 기준: `DESIGN.md`

---

## 리스크 잔존 항목

| 항목 | 상태 |
|------|------|
| `react-spinners` React 19 peerDep 경고 | 런타임 이상 없음, 공식 업데이트 대기 |
| `prisma db push` 미실행 | DATABASE_URL 설정 후 실행 필요 |
| `logout` 순서 (`deleteTmpUserData` → `signOut`) | cascade 삭제 후 signOut 에러 가능 — **Phase A-1에서 로그아웃 삭제 제거로 해소 예정** |

---

## Phase A — 공유 클립 페이지 + 기조 재설계

> 전략 근거: `planner.md` Direction A + 운영 기조 결정(2026-06-02)
> **핵심**: A는 라우트 추가가 아니라 "익명 휘발 정책 재설계"가 본체다. 공유 URL이 살아있으려면 로그아웃 삭제를 TTL 정리로 바꾸고 공개 클립을 보존해야 한다.

### 선결정 항목 (구현 전 확정 필요)

| 항목 | 기본값 제안 | 비고 |
|------|------------|------|
| TTL 기간 N | **30일 비활성** | 너무 짧으면 공유 직후 사라짐, 길면 용량 누적 |
| /explore 정렬 | **최신순(createAt desc)** | 인기순은 `playCount` 필요(Phase I 연계) — 후속 |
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

> 전략 근거: `planner.md` Direction M — "데이터 인프라 + 정직한 시드". 같은 영상 집계를 위해 URL을 canonical ID로 통일. M의 UI와 무관하게 **지금** 데이터 위생상 넣는다.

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

## 디자인 개선 계획

> 기준: `DESIGN.md` (Pinterest 디자인 시스템 분석)  
> **핵심 원칙: shadcn 시스템을 존중한다.**  
> — CSS 변수 → Tailwind 시맨틱 클래스 → shadcn variant 순서로 계층을 따른다.  
> — 인라인 스타일, 하드코딩 hex(`bg-[#e60023]`), 비-시스템 Tailwind 클래스(`rounded-2xl` 등)로 목적만 달성하는 행위는 지양한다.

---

### 전제: shadcn 클래스 계층 이해

```
globals.css :root { --primary: ... }        ← 1단계: CSS 변수 (유일한 색 정의 위치)
          ↓
@theme inline { --color-primary: var(--primary) }  ← Tailwind 변수에 브리지
          ↓
Tailwind class: bg-primary, text-primary-foreground ← 2단계: 시맨틱 클래스
          ↓
shadcn variant: <Button> (variant="default") ← 3단계: 컴포넌트 변형
```

색을 바꾸려면 반드시 1단계(CSS 변수)에서만 한다. 2·3단계에서는 변수를 참조하는 클래스를 사용한다.

---

### Phase 1 — CSS 변수 정렬 (`app/globals.css`)

shadcn이 정의한 CSS 변수를 DESIGN.md 팔레트로 교체한다. **이 단계 이후 Phase 2~5에서 하드코딩 hex는 사용하지 않는다.**

| 변수 | 현재 값 | 목표 값 | DESIGN.md 토큰 |
|------|---------|---------|----------------|
| `--background` | `oklch(1 0 0)` | `#fbfbf9` | surface-soft |
| `--foreground` | `oklch(0.145 0 0)` | `#000000` | ink |
| `--card` | `oklch(1 0 0)` | `#f6f6f3` | surface-card |
| `--card-foreground` | `oklch(0.145 0 0)` | `#000000` | ink |
| `--primary` | `oklch(0.205 0 0)` | `#e60023` | primary (Pinterest Red) |
| `--primary-foreground` | `oklch(0.985 0 0)` | `#ffffff` | on-primary |
| `--secondary` | `oklch(0.97 0 0)` | `#e5e5e0` | secondary-bg |
| `--secondary-foreground` | `oklch(0.205 0 0)` | `#000000` | on-secondary |
| `--muted` | `oklch(0.97 0 0)` | `#f6f6f3` | surface-card |
| `--muted-foreground` | `oklch(0.556 0 0)` | `#62625b` | mute |
| `--border` | `oklch(0.922 0 0)` | `#dadad3` | hairline |
| `--input` | `oklch(0.922 0 0)` | `#dadad3` | hairline |
| `--ring` | `oklch(0.708 0 0)` | `#435ee5` | focus-outer |
| `--radius` | `0.625rem` | `1rem` | rounded.md (16px) |

**`--radius` 변경의 연쇄 효과 (의도된 변경):**
```
--radius-sm: calc(1rem * 0.6) = 0.6rem ≈ 10px   → rounded-sm
--radius-md: calc(1rem * 0.8) = 0.8rem ≈ 13px   → rounded-md
--radius-lg: 1rem              = 16px             → rounded-lg  ← 버튼/카드 기본값
```
이후 코드에서 16px radius가 필요하면 `rounded-lg`를 사용한다. `rounded-2xl`(Tailwind 내장값, CSS 변수 무관)은 사용하지 않는다.

**삭제 대상 (dead code):**
```css
/* 현재 사용하지 않는 구 라이브러리(react-input-range) 잔재 — 삭제 */
.input-range__track--active { background:#ff0000 !important; }
.input-range__slider, .input-range__slider-container { background: #ff0000 !important; border:none !important; }
```

---

### Phase 2 — Header (`features/auth/components/Header.tsx`)

**현재 문제:**
- 로그인 버튼: plain `<button>` + 하드코딩 `bg-[#9D56F7]`
- 로그아웃 버튼: plain `<button>` + `hover:bg-red-500` (Tailwind 내장 red, 브랜드 레드 아님)

**변경 방향:** shadcn `<Button>` variant 활용

```tsx
// 로그인 (primary CTA) — Phase 1 후 bg-primary = #e60023 자동 적용
<Button onClick={handleLogin} disabled={isPending || isLoading}>
  회원가입 없이 자동 로그인
</Button>

// 로그아웃 (secondary) — Phase 1 후 bg-secondary = #e5e5e0 자동 적용
<Button variant="secondary" onClick={handleLogout} disabled={isPending}>
  내 정보 삭제하고 로그아웃
</Button>

// 헤더 하단 보더 — border-b border-border (→ var(--border) = #dadad3)
<header className="... border-b border-border">
```

---

### Phase 3 — 메인 페이지 (`app/page.tsx`)

#### 3-1. 검색 인풋 영역

**현재:** 하단 보더만 있는 날 것의 인풋 + 파란 버튼

**변경:**
```tsx
// 인풋 컨테이너 — bg-muted(= surface-card), rounded-full(pill), border-border
<div className="flex w-full xl:w-225 bg-muted rounded-full border border-border px-4 h-12 items-center
                focus-within:bg-background focus-within:ring-2 focus-within:ring-ring">
  <input className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-sm" ... />

  // 버튼 — shadcn <Button> default variant (Phase 1 후 자동으로 레드)
  <Button size="sm" onClick={...}>영상 가져오기</Button>
</div>
```

#### 3-2. 타이포그래피

**현재:** `text-3xl font-bold` (임의), `text-gray-400` (하드코딩)

**변경:**
```tsx
// 앱 타이틀 — DESIGN.md heading-xl 스펙
<h1 className="text-2xl font-bold tracking-tight">Youtube-clipper</h1>

// 서브타이틀 — text-muted-foreground (→ var(--muted-foreground) = #62625b)
<h2 className="text-sm text-muted-foreground">좋아하는 유튜브 영상의 구간을 저장해 보세요!</h2>

// 빈 상태 제목 — text-muted-foreground
<h1 className="... text-muted-foreground">원하는 시간을 지정하고...</h1>
```

#### 3-3. 영상 플레이스홀더

**현재:** `bg-white border border-gray-200` — 흰 박스

**변경:**
```tsx
// bg-card(= surface-card), rounded-lg(= 16px via CSS 변수), border-border
<div className="w-full aspect-video bg-card rounded-lg border border-border" />
```

#### 3-4. 클립 이름 인풋 & 저장 버튼

**현재:** 인라인 보더 스타일 인풋 + 초록 버튼

**변경:**
```tsx
// 이름 인풋 — border-input, rounded-lg, focus-visible:ring-ring
<input className="rounded-lg border border-input bg-background px-4 h-11 text-sm w-96
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" ... />

// 저장 버튼 — shadcn <Button> default (자동으로 레드 CTA)
<Button onClick={() => saveClip(nameRef.current)}>
  저장 <ScissorsIcon className="w-4" />
</Button>
```

---

### Phase 4 — ClipList (`features/video/components/clipList.tsx`)

**현재 문제:**
- 카드: `bg-white border-none` — 흰색, 배경과 구분 없음
- 빈 상태: `text-gray-300` (하드코딩)
- 로딩 스피너: `#36d7b7` (하드코딩)

**변경:**
```tsx
// 카드 — bg-card(= #f6f6f3), rounded-lg, hover:bg-secondary
<li className="flex w-96 justify-between items-center bg-card rounded-lg p-3
               hover:bg-secondary transition-colors">

// 이름 — font-bold text-sm (text-foreground 자동)
// 시간 — text-sm text-muted-foreground

// 아이콘 버튼 — shadcn <Button variant="ghost" size="icon">
<Button variant="ghost" size="icon" onClick={...}>
  <ClipboardDocumentIcon className="w-4" />
</Button>

// 빈 상태 — text-muted-foreground
<p className="text-muted-foreground">클립이 없습니다.</p>

// 로딩 스피너 색상 — CSS 변수로 참조 불가(라이브러리 prop), 예외적으로 current color 활용
<ClipLoader color="currentColor" className="text-primary" />
// → react-spinners가 currentColor를 지원하지 않으면: color prop을 제거하고 css로 덮어쓰지 않음.
//   대신 스피너 wrapper에 text-primary 적용 후 ClipLoader의 기본색을 수용하거나
//   다른 해결책을 찾는다. 이 부분은 구현 시 확인 필요.
```

---

### Phase 5 — 슬라이더 (`features/video/components/slider.tsx`)

**현재 문제:**
- 썸 색상: `bg-red-500` (Tailwind 내장 red, `#ef4444`) — 브랜드 레드 `#e60023` 아님

**변경:**
```tsx
// bg-red-500 → bg-primary (Phase 1 후 var(--primary) = #e60023)
<div className="flex justify-center items-center size-5 bg-primary rounded-full" ...>
```

**getTrackBackground의 colors prop — 라이브러리 API 제약 (허용되는 예외):**
```tsx
// react-range의 getTrackBackground()는 JS 함수로 CSS 변수를 받을 수 없음.
// 실제 색상값을 전달해야 하므로 여기서만 예외적으로 색 값을 직접 명시한다.
// 단, 브랜드 레드는 #e60023으로 통일하고 주석으로 이유를 표기한다.
colors: ["#dadad3", "#e60023", "#dadad3"]  // border(hairline), primary, border(hairline)
```

**`style={{...props.style}}` — 라이브러리 필수 prop (변경 금지):**
react-range가 썸/트랙 위치 계산을 위해 주입하는 인라인 스타일. 건드리면 슬라이더 동작이 깨짐.

---

### 구현 순서

```
Phase 1 (globals.css 변수 교체)
  ↓ — 이후 shadcn 전체에 색·radius 자동 반영
Phase 2 (Header) + Phase 5 (Slider) — 병렬 가능
  ↓
Phase 3 (page.tsx) + Phase 4 (ClipList) — 병렬 가능
```

---

### 변경 금지 항목

- `components/ui/button.tsx` — 컴포넌트 파일 자체는 수정하지 않는다
- `components.json` — shadcn 설정 파일 수정 없음
- Header `h-16` (64px) — DESIGN.md `primary-nav` height와 일치
- slider.tsx `style={{...props.style}}` — react-range 라이브러리 필수 prop
- 모든 로직·훅·API 코드 — 디자인 단계에서 수정 없음

---

### 체크리스트

- [x] Phase 1: `globals.css` — CSS 변수 교체 + dead code(.input-range__*) 삭제
- [x] Phase 2: `Header.tsx` — plain `<button>` → `<Button>` variant 교체 + `border-b border-border`
- [x] Phase 3-1: `page.tsx` — 검색 인풋 → `bg-muted rounded-full` + `<Button>` default
- [x] Phase 3-2: `page.tsx` — 타이포 → `text-muted-foreground`, `tracking-tight`
- [x] Phase 3-3: `page.tsx` — 플레이스홀더 → `bg-card rounded-lg border-border`
- [x] Phase 3-4: `page.tsx` — 이름 인풋 → `border-input rounded-lg focus-visible:ring-ring` + `<Button>` default
- [x] Phase 4: `clipList.tsx` — 카드 `bg-card rounded-lg`, 아이콘 `<Button variant="ghost" size="icon">`, 빈 상태 `text-muted-foreground`
- [x] Phase 5: `slider.tsx` — 썸 `bg-primary`, track colors에 `#e60023` + `#dadad3` 명시(허용 예외)
