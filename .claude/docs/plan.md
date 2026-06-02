# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md` | 디자인 기준: `DESIGN.md`

---

## 리스크 잔존 항목

| 항목 | 상태 |
|------|------|
| `react-spinners` React 19 peerDep 경고 | 런타임 이상 없음, 공식 업데이트 대기 |
| `prisma db push` 미실행 | DATABASE_URL 설정 후 실행 필요 |
| `logout` 순서 (`deleteTmpUserData` → `signOut`) | cascade 삭제 후 signOut 에러 가능 — DB 연결 후 확인 필요 |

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
