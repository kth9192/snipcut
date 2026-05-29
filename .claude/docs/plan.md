# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md`

---

## 완료 이력

| Phase | 내용 | 결과 |
|-------|------|------|
| Phase 1 | Tailwind CSS 3 → 4 | tailwindcss@4.3.0, globals.css `@import` 방식 전환, tailwind.config.js 삭제 |
| Phase 2 | TypeScript 현대화 | tsconfig target `ES2022`, baseUrl 제거, typescript@6.0.3 |
| Phase 3 | Next.js 16 + React 19 | next@16.2.6, react@19.2.6, `await cookies()`, async params, viewport 분리 |
| Phase 4 | 기술 부채 해결 | `.env.local` 생성, `page.tsx`/`player.tsx` 잔여 이슈 수정 |
| Phase 6 | better-auth 마이그레이션 | iron-session/next-auth 제거, better-auth@1.6.11 + anonymous 플러그인, Prisma 스키마 재작성(User UUID), `/api/session` 삭제 |
| Phase 7 | API 코드 품질 | Phase 6 재작성 과정에서 일괄 처리 완료 |
| Phase 8 | react-player 리팩토링 | `loop` prop 제거, `onDuration` 기반 duration 취득, `onProgress` 구간 루프, react-player@2.16.1 |
| Phase 9 | Bulletproof React 구조 | feature 기반 폴더 구조, `lib/` `features/` `stores/` `hooks/` `utils/` `components/` 분리, `libs/` `shared/` 삭제 |
| Phase 6 리뷰 수정 | 버그/보안/정리 | `delete` + userId 소유권 검증, `defaultSession` 제거, `console.log` 제거, 응답 body 통일 |
| Phase 10 | React Compiler + ESLint | `babel-plugin-react-compiler` 제거, `eslint-plugin-react-compiler` 추가, flat config 전환, feature 크로스 임포트 금지 |

---

## 리스크 잔존 항목

| 항목 | 상태 |
|------|------|
| `react-spinners` React 19 peerDep 경고 | 런타임 이상 없음, 공식 업데이트 대기 |
| `prisma db push` 미실행 | DATABASE_URL 설정 후 실행 필요 |
| `logout` 순서 (`deleteTmpUserData` → `signOut`) | cascade 삭제 후 signOut 에러 가능 — DB 연결 후 확인 필요 |
