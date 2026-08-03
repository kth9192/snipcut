# Snipcut

> **유튜브에서 좋아하는 구간만**

유튜브 영상의 특정 구간을 잘라 저장하고, 구간을 반복 재생·공유하는 도구.

사용자가 직접 원하는 구간을 잘라 반복 소비하는 방식 — 쇼츠가 대중화되기 전, 같은 소비 패턴을 구현했던 프로젝트다. 포트폴리오 공개 버전이므로 익명 계정으로 운영된다. ("Snipcut"은 독자 브랜드명이며 유튜브/Google과 무관하다.)

## 데모

https://snipcut-app.vercel.app/

## 핵심 기능

1. 로그인 → 익명 계정 자동 생성
2. YouTube URL 입력 → 영상 로드 (타임스탬프 링크 지원)
3. 슬라이더로 구간(시작/끝) 조정 후 저장
4. 저장된 클립 선택 → 해당 구간 반복 재생
5. 클립 공개 전환 → `/clip/[id]` 공유 페이지(OG 미리보기) · `/explore` 갤러리 노출
6. 로그아웃 → 세션 종료(데이터 유지) / "데이터 삭제하고 탈퇴" → 계정·클립 전체 삭제

## 기술 스택

| 분류 | 기술 |
|------|------|
| 프레임워크 | Next.js 16 / React 19 |
| 언어 | TypeScript 6 |
| 스타일링 | Tailwind CSS 4 |
| 상태관리 | Zustand / TanStack Query |
| 인증 | better-auth (anonymous) |
| DB | Prisma + NeonDB (PostgreSQL) |
| 영상 | react-player |
| 패키지 매니저 | pnpm |
