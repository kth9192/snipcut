# Task 실행 로그

> 완료 이력: `done.md` | 현재 계획: `plan.md`

---

## 현황

**Phase U(의존성 업그레이드) 완료 (2026-06-17)** → `done.md` 이관.
- U-0~U-3, U-5 완료. **U-4(eslint 10) 보류** (eslint-plugin-react 미지원).

## 다음: Phase A — 공유 클립 페이지 + 기조 재설계

`plan.md` Phase A 구현 순서대로 진행 예정. A-0(스키마)·A-0b(`videoId`) 중 **A-0의 스키마/DB(isPublic·videoId·인덱스)는 U-3 force-reset으로 이미 반영됨** → A-0b는 `extractVideoId` 유틸 + `POST /api/video` 적용 + 백필 + 테스트부터 시작.

- [ ] A-0b: `extractVideoId` 유틸 + `POST /api/video` videoId 채움 + 백필 + 테스트
- [ ] A-1: `useSession.ts` 로그아웃 삭제 제거
- [ ] A-2: Header 탈퇴 버튼
- [ ] A-3: TTL cron
- [ ] A-4~A-8: GET API / 토글·링크 / `/clip/[id]` / `/explore` / `/privacy`
