# CLAUDE.md

---

다음 지시사항을 따라야합니다.

- 해당 파일을 전체 작업에 참조할 것.
- 이하 문서에서 @@으로 시작하는 텍스트는 사용자가 추가한 주석. 주석을 참고해 문서를 건드리게 되면 주석은 삭제할 것.
- 모든 작업은 코드베이스를 분석한 reasearch.md를 기반으로 하며 특정 폴더나 기능을 깊이있게 이해하는 작업을 수행한다면 반드시 결과를 research.md에 정리/수정해야함
- 모든 구현 전 plan.md를 작성해야 하며 사용자의 plan.md 검토 후 허가없이 코딩을 시도하지 말 것
- plan.md 작성 전 rules.md(작업 규칙·회고)를 반드시 읽고, 작업 중 새 교훈이 나오면 rules.md에 누적 기록할 것
- plan.md 작성시 planner.md 서브 에이전트를 활용할 것
- 구현 허가 후 모델은 plan.md의 체크리스트로 진행 상황을 추적할 것 (별도 추적 문서 두지 않음)
- 완료된 작업은 done.md로 옮겨 plan.md가 비대해져 토큰에 문제가 생기는 것을 방지할 것
- 유효하다고 판단되는 경우 sonnet/haiku 하위 에이전트를 만들어서 실행하도록 허용함
- 모든 단계는 한번에 구현되는 것이 아니라 단계적으로 실행되고 의사소통 될 것
- 편집하는 모든 md파일을 간결하게 유지하려 노력할 것
- 이하 소프트웨어 개발 원칙을 지킬것
  - keep it simeple stupid
  - you ain't gonna need it
  - do not repeat yourself

## 프로젝트 개요

유튜브 영상의 특정 구간을 저장하고 구간 반복 재생하는 서비스.

사용자가 직접 원하는 구간을 잘라 반복 소비하는 방식 — 쇼츠가 대중화되기 전, 같은 소비 패턴을 구현했던 프로젝트다. 현재 리뉴얼의 목표는 이 기획을 쇼츠가 보편화된 지금 시점으로 기획 단계부터 현대화하는 것.

포트폴리오 공개 버전이므로 구글 계정 대신 익명 계정으로 운영된다.

**핵심 플로우**

1. 로그인 → 익명 계정 자동 생성
2. YouTube URL 입력 → 영상 로드 (타임스탬프 링크 지원)
3. 슬라이더로 구간(시작/끝) 조정 후 저장
4. 저장된 클립 선택 → 해당 구간 반복 재생
5. 로그아웃 → 계정·클립 전체 삭제

## 참조문서(docs/)

- product.md - 제품 기획 문서 (방향·범위·의사결정)
- research.md - 코드베이스 지식 컨텍스트
- plan.md - 상세 구현 계획 + 진행 추적 (Phase·선결정·체크리스트)
- done.md - 완료 업무 아카이빙(plan.md에서 추적 종료된 완료 업무)
- rules.md - 작업 규칙 및 회고

## 사용기술

- Next.js 16 / React 19 / TypeScript 6
- Tailwind CSS 4 / better-auth
- Zustand / React-query / axios
- Prisma / NeonDB (PostgreSQL serverless)
- react-player / react-range
- pnpm
