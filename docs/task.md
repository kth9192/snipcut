# Task 실행 로그

> 완료 이력: `done.md` | 현재 계획: `plan.md`

---

## 현황 (2026-06-30)

**Phase U·A + 공개 페이지 디자인 폴리시(D0~D6)까지 전부 완료** → `done.md` 이관.
코드베이스 현황은 `research.md` 최신화 완료(SWR→React Query·스키마·API·구조 반영).

- Phase A: 백엔드(A-0~A-4) + 프론트(A-0c·A-5~A-8) 완료. `extractVideoId` 테스트 4건 통과.
- 디자인 폴리시 D0~D6: 공유 뷰어·카드·explore·not-found·푸터 정비 완료.
- **활성 계획은 Phase J(키보드 단축키) 하나** — 아직 미착수.

## 다음: Phase J — 키보드 퍼스트 인터랙션

> 상세 매핑·주의는 `plan.md` → "Phase J". DB 변경 없음. `react-hotkeys-hook` + 도움말 모달 1개.

- [ ] J-0: `react-hotkeys-hook` 설치
- [ ] J-1: `useKeyboardShortcuts` 훅 배선 + `playing` 상태 최소 추가 + 폼 포커스 가드
- [ ] J-2: `ShortcutHelp` 모달 (`?`)

## 잔여 / 백로그 (비긴급)

- [ ] `lib/axios.ts` 401 인터셉터 no-op → 실제 동작 (선결정 필요, `plan.md` 백로그)
- ESLint 9→10 보류 (`eslint-plugin-react` 비호환)
