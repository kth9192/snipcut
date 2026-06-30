# Task 실행 로그

> 완료 이력: `done.md` | 현재 계획: `plan.md`

---

## 현황

**Phase U 완료(2026-06-17)** · **Phase A 백엔드/코어 완료(확인 2026-06-23)** · **A-5·A-6 프론트 완료(2026-06-24)** → `done.md` 이관.

- Phase A: A-0~A-4 + **A-5(토글 UI·공유)** + **A-6(/clip/[id] 뷰어)** + **A-0c(공통)** 완료. `extractVideoId` 테스트 4건 통과.
- **U-4(eslint 10) 보류** — `eslint-plugin-react` 미지원.
- 잔여: `Video.createdAt` 타입명이 스키마 `createAt`과 불일치(미사용·무해, 소비 전 정렬).

## 다음: Phase A 남은 프론트 (`plan.md` 순서대로)

- [x] A-5: clipList 공개 토글 UI(Switch) + 공유=publish-on-share + RQ 무효화
- [x] A-6: `/clip/[id]` 서버 뷰어 + `generateMetadata` OG (cache dedup)
- [x] A-7: `/explore` 갤러리(스켈레톤·페이지네이션·더보기) — 진입점 링크는 A-8에서
- [x] A-8: `/privacy` 정적 페이지 + 푸터 + 진입점(gnb) + 리브랜딩(Snipcut)

## 디자인 폴리시 (트랙)

> 상세 순서·선결정·재사용: `plan.md` → "디자인 폴리시 — 공개 페이지". 코딩은 사용자 진행, 본 절은 추적용.

- **메인 리디자인 완료**(커밋 `5c7d330`·`83f544e`): 쿨톤 팔레트·에디토리얼 레이아웃·Pretendard·워크스페이스 그룹핑·브랜딩 통일(Snipcut).
- **공개 페이지 폴리시 (진행)** — 앱 스크린샷 검증(2026-06-29): 메인 OK, 공유 뷰어·explore·카드 허전 → 정비.
  - 선결정 **확정(2026-06-30)**: **P1 = 라이트 전용** · **P2 = 쿨다크 토큰 신설**
  - [x] D0 전역 Toast(선행) — `showToast`/`hideToast` 스토어 + `GlobalToast` layout 마운트 (tsc 통과)
  - [x] (정리) heroicons 제거 → lucide 통일 (3파일·6아이콘 + `@heroicons/react` 패키지 삭제)
  - [x] D1 공유 뷰어 본문 — 복사=공유링크 `${origin}/clip/${id}` · 공통 훅 `useCopyToast`(clip.tsx 중복 제거) · explore CTA · 위계 정리(메타 muted·복사 outline·플레이어 프레임) (tsc 통과)
  - [x] D3 카드 — 그라데이션+blur페이드·제목 좌측 text-sm·길이 배지·hover scale/lift+이미지 줌
  - [x] D4 explore 헤더 + 공통 `EmptyState`(`components/`, 빈/에러 연결)
  - [x] D2 not-found — 루트 `app/not-found.tsx` + clip 전용, EmptyState 재사용
  - [x] D5 스켈레톤 토큰화(`bg-gray-200`→`bg-muted`)
  - [x] D6 푸터 쿨다크 토큰(`--footer` 신설→`bg-footer`)
  - **→ 공개 페이지 폴리시 트랙 완료**
