# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md`

---

## 완료 이력

| Phase | 내용 | 결과 |
|-------|------|------|
| Phase 1 | Tailwind CSS 3 → 4 | tailwindcss@4.3.0, @tailwindcss/postcss, globals.css `@import` 방식 전환, tailwind.config.js 삭제 |
| Phase 2 | TypeScript 현대화 | tsconfig target `es5→ES2017`, typescript@5.8.3 (6은 Next.js 14 미지원으로 보류 → Phase 3에서 해결) |
| Phase 3 | Next.js 16 + React 19 | next@16.2.6, react@19.2.6, typescript@6.0.3, `await cookies()`, async params, viewport 분리, 라우트 핸들러 타입 정리 |
| Phase 4 | 기술 부채 해결 | `.env.local` 생성(SESSION_SECRET), `page.tsx` 미사용 변수 제거, `player.tsx` useEffect deps 수정 |

---

## 진행 예정

### Phase 6 — iron-session → better-auth 마이그레이션

**배경**: iron-session은 단순 쿠키 암호화만 담당하며, 세션 로직(유저 생성/삭제)이 API 라우트에 수동으로 분산되어 있음. better-auth의 `anonymous` 플러그인으로 대체하면 세션 수명주기가 라이브러리 레벨에서 관리됨.

**접근**:
- better-auth anonymous 플러그인: 클릭 한 번으로 익명 세션 생성 → 프로젝트의 "임시 계정" 패턴과 정확히 일치
- DB: better-auth가 자체 user/session 테이블 관리 → `User` 모델은 유지, `Video`의 `userId` foreign key 연결 방식만 조정 필요
- 클라이언트: `@better-auth/client` → `signIn.anonymous()` / `signOut()`
- 서버: `auth.api.getSession(headers)` 로 기존 `getIronSession` 대체

**변경 파일**:
| 파일 | 작업 |
|------|------|
| `libs/server/auth.ts` | better-auth 인스턴스 설정으로 교체 |
| `libs/server/client.ts` | Prisma 클라이언트 유지 (better-auth에 전달) |
| `app/api/auth/[...all]/route.ts` | better-auth 핸들러 (신규) |
| `app/api/session/route.ts` | 제거 또는 래퍼로 단순화 |
| `app/api/auth/clean/route.ts` | `auth.api.getSession` 기반으로 재작성 |
| `app/api/video/route.ts` | 세션 조회 방식 변경 |
| `app/api/video/[id]/route.ts` | 세션 조회 방식 변경 |
| `libs/client/user.ts` | better-auth 클라이언트 사용 |
| `app/page.tsx` | `signIn.anonymous()` / `signOut()` 호출로 변경 |

**리스크**:
- better-auth 기본 스키마(user, session, account 테이블) 추가 필요 → Prisma 마이그레이션 필요
- NeonDB serverless 환경에서 better-auth DB 어댑터 호환성 확인 필요 (prisma 어댑터 사용)

---

### Phase 7 — API 코드 품질 최적화

Phase 6 완료 후 진행. iron-session 제거로 자동 해결되는 항목 제외한 잔여 정리.

| 항목 | 파일 | 작업 |
|------|------|------|
| next-auth 패키지 제거 | `package.json` | `next-auth@^4.24.7` 의존성 삭제 |
| 불필요한 `password` 필드 | `api/session/route.ts` | POST body에서 `password` 파싱 제거 |
| 중복 if 조건 | `api/auth/clean/route.ts` | `if (session && session.username)` + 내부 `if (session.username)` 중복 제거 |
| 주석 처리된 getToken | `api/video/route.ts` | 사용 안 하는 next-auth 코드 블록 삭제 |

---

## 리스크 잔존 항목

| 항목 | 상태 |
|------|------|
| `react-spinners` React 19 peerDep 경고 | 런타임 이상 없음, 공식 업데이트 대기 |
| `sharp` 빌드 스크립트 | `pnpm.onlyBuiltDependencies`로 허용 설정 완료 |
| TypeScript 6 CSS import | Next.js 16에서 해결됨 |
