# 작업 원칙과 결정 기록

> **모든 R항목이 상시 명령은 아니다.** 아래 공통 원칙만 기본으로 적용하고, R번호는 관련 조건의 결정·관측을 찾는 식별자로 쓴다. 사용자 합의와 작업 권한은 AGENTS.md·plan.md, 현재 기술 제약은 research.md가 정본이다.
>
> **정리: 2026-09-09.** 날짜는 원기록에 명시된 것만 사용했다. 「날짜 미기재」는 추정하지 않았다. 과거 관측의 재실측이나 기존 합의 전체의 재승인을 뜻하지 않는다.

## 공통 원칙

- **승인 범위 안에서 작업한다.** 제안·에이전트 기록은 사용자 승인이 아니다. 합의 충돌·정정은 plan의 갱신 절차로 처리한다.
- **주장에 맞는 증거로 판단한다.** 관측과 가설, 합의와 구현, 검사 통과와 실제 성공을 구분한다. 확인하지 않은 범위까지 결론을 넓히지 않는다.
- **변경의 영향만큼 검증한다.** 적용 환경·데이터·버전이 달라지면 옛 처방이 맞는지 확인한다. 검증 자체가 데이터 변경이나 외부 실행이면 별도 권한 범위를 따른다.

## 기록을 사용하는 방법

| 분류 | 의미 |
|---|---|
| 원칙의 사례 | 위 원칙의 근거. 독립적인 추가 명령이 아님 |
| 조건부 결정·환경 제약 | 당시 조건에서 채택한 선택. 같은 조건인지와 현재 정본을 확인 |
| 기술·관측 사례 | 문제를 구별한 증거. 특정 처방의 자동 적용 근거가 아님 |
| 도구로 강제 | 현재 검사·설정이 맡는 범위. 문서가 코드를 대신하지 않음 |
| 정정·철회 | 옛 결론과 변경 이유를 보존. 옛 처방을 실행하지 않음 |

실패가 반복됐다고 자동으로 규칙을 추가하지 않는다. 먼저 관측·조건·결과를 기록한다. 공통 지시로 올리는 것은 별도 판단이며, 모델의 자기반성만으로 원인이 입증되지는 않는다. 기술 제약의 현행 값은 research·코드, 긴 실험 경위는 done에 두고 여기서 연결한다. 과거 결정을 바꿀 때는 해당 항목에 날짜·바뀐 판단·이유를 남긴다.

필요한 항목을 아래 색인에서 고르고 연결된 본문만 읽는다. 새 기록은 관련 본문 묶음과 이 색인에 함께 추가한다. R번호는 안정 식별자이므로 본문을 옮겨도 바꾸지 않는다.

## 본문 묶음

| 영역 | 본문 |
|---|---|
| 도구·의존성 | [R1·R3·R11·R12·R16·R19](rules/tooling-and-dependencies.md) |
| 작업·검증 | [R4·R6·R8·R10·R14·R15·R26·R28·R30](rules/workflow-and-verification.md) |
| 데이터·경계 | [R7·R9·R13·R17·R18·R20·R22](rules/data-and-boundaries.md) |
| UI·브라우저 | [R5·R21·R23·R24·R25·R27](rules/ui-and-browser.md) |

## 필요한 기록 찾기

코드 표면은 **찾아볼 기록의 위치**다. 경로가 맞는다는 이유로 그 기록의 처방을 적용하지 않는다. docs-check가 이 표를 읽으므로 형식과 R번호를 유지한다. 도구 알림의 “규칙”이라는 표현도 아래 분류에 따라 읽는다.

| | 영역 | 코드 표면 | 요지 |
|---|---|---|---|
| [R1](rules/tooling-and-dependencies.md#r1) | 의존성 업그레이드 | `package.json` `pnpm-lock.yaml` | 사례 — 해당 조건에서만 참고 |
| [R3](rules/tooling-and-dependencies.md#r3) | 스토어·훅 명명 | 린트 | 도구로 강제 — 해당 조건에서만 참고 |
| [R4](rules/workflow-and-verification.md#r4) | 진척 판정 | `features/video/components/player.tsx` | 원칙의 사례·기술 제약 — 해당 조건에서만 참고 |
| [R5](rules/ui-and-browser.md#r5) | 훅의 전제·플래그 | `hooks/*` `features/*/hooks/*` | 조건부 결정 — 해당 조건에서만 참고 |
| [R6](rules/workflow-and-verification.md#r6) | 문서의 잔여 메모 | `docs/*.md` | 원칙의 사례 — 해당 조건에서만 참고 |
| [R7](rules/data-and-boundaries.md#r7) | nullable 컬럼 | `prisma/schema.prisma` `app/api/**/route.ts` | 기술 사례 — 해당 조건에서만 참고 |
| [R8](rules/workflow-and-verification.md#r8) | 렌더 경계 이동 | `app/**/page.tsx` | 원칙의 사례 — 해당 조건에서만 참고 |
| [R9](rules/data-and-boundaries.md#r9) | 공유 상수 | `features/*/**` | 조건부 결정 — 해당 조건에서만 참고 |
| [R10](rules/workflow-and-verification.md#r10) | 바깥 시스템 | — | 원칙의 사례 — 해당 조건에서만 참고 |
| [R11](rules/tooling-and-dependencies.md#r11) | 취약점 대응 | `package.json` `pnpm-lock.yaml` | 조건부 결정 — 해당 조건에서만 참고 |
| [R12](rules/tooling-and-dependencies.md#r12) | 도구 출력 읽기 | — | 원칙의 사례 — 해당 조건에서만 참고 |
| [R13](rules/data-and-boundaries.md#r13) | 캐시·사용자 경계 | `features/video/api/*` `hooks/use-session.ts` | 조건부 결정 — 해당 조건에서만 참고 |
| [R14](rules/workflow-and-verification.md#r14) | 비용 판단 | — | 사례 — 해당 조건에서만 참고 |
| [R15](rules/workflow-and-verification.md#r15) | 세는 검사·0건 | `scripts/*-check.mjs` | 원칙의 사례 — 해당 조건에서만 참고 |
| [R16](rules/tooling-and-dependencies.md#r16) | 문서 규칙의 기계화 | `scripts/docs-check.mjs` | 조건부 결정·정정 — 해당 조건에서만 참고 |
| [R17](rules/data-and-boundaries.md#r17) | 훅 종류 전환과 캐시 | `features/video/api/*.ts` | 기술 사례 — 해당 조건에서만 참고 |
| [R18](rules/data-and-boundaries.md#r18) | 공유 DB와 마이그레이션 | `prisma/migrations/**` | 환경 제약 — 해당 조건에서만 참고 |
| [R19](rules/tooling-and-dependencies.md#r19) | 잉여 필드·객체 리터럴 | `app/api/**/route.ts` `app/sitemap.ts` `app/(public)/clip/[id]/page.tsx` `app/(public)/curator/[id]/page.tsx` `scripts/*.ts` `features/video/api/*.ts` | 기술 관측 — 해당 조건에서만 참고 |
| [R20](rules/data-and-boundaries.md#r20) | 응답 경계 배선 | `app/api/**/route.ts` `lib/api.ts` `features/video/api/*.ts` | 조건부 결정 — 해당 조건에서만 참고 |
| [R21](rules/ui-and-browser.md#r21) | 선언과 배선 | `app/globals.css` | 기술 사례·정정 — 해당 조건에서만 참고 |
| [R22](rules/data-and-boundaries.md#r22) | auth 경계와 서버 재실행 | `hooks/use-session.ts` | 조건부 결정 — 해당 조건에서만 참고 |
| [R23](rules/ui-and-browser.md#r23) | 화면에 닿는 선언 | `features/**/*.tsx` `components/**/*.tsx` `app/globals.css` | 기술 사례 — 해당 조건에서만 참고 |
| [R24](rules/ui-and-browser.md#r24) | 브라우저 실측 | `features/video/components/detail/clip-timebar.tsx` `features/video/components/editor/playhead-marker.tsx` | 관측 사례 — 해당 조건에서만 참고 |
| [R25](rules/ui-and-browser.md#r25) | 오버레이와 스크롤 | `components/gnb.tsx` `components/gnb-menu.tsx` `components/ui/sheet.tsx` | 조건부 결정 — 해당 조건에서만 참고 |
| [R26](rules/workflow-and-verification.md#r26) | plan 기록을 승인으로 오인 | — | 철회된 처방·합의 정정 — 목적 해석으로 합의를 변경하지 않음 |
| [R27](rules/ui-and-browser.md#r27) | 정적 프리렌더와 세션 UI | `hooks/use-session.ts` `app/page.tsx` `app/layout.tsx` | 기술 사례·정정 — 해당 조건에서만 참고 |
| [R28](rules/workflow-and-verification.md#r28) | squash 머지와 merge-base | — | 기술 관측·조건부 결정 — 해당 조건에서만 참고 |
| [R29](rules/data-and-boundaries.md#r29) | Prisma `where`의 `undefined` | `app/api/**/route.ts` `app/**/page.tsx` | 기술 사례·인증 우회 — 세션 스코프 조회(라우트·서버 페이지)에서 확인 |
| [R30](rules/workflow-and-verification.md#r30) | 빌드에 거는 검사의 자료 | `scripts/*-check.mjs` `package.json` | 기술 관측·조건부 결정 — 해당 조건에서만 참고 |

R2는 2026-08-31 R1에 통합됐다. 기존 참조를 보존하기 위해 번호를 재정렬하지 않는다.

## 날짜별 주요 결정

전부 새 합의가 아니라 원기록의 결정 이력이다. 날짜가 없는 사례는 연결된 R항목에 그대로 남겼다.

| 날짜 | 결정·정정 | 기록 |
|---|---|---|
| 2026-07-28 | Compiler 오진 정정·닉네임 센티널 제거 | [R3](rules/tooling-and-dependencies.md#r3), [R9](rules/data-and-boundaries.md#r9) |
| 2026-08-03 | 명명 린트·pnpm 설정 경로 채택 | [R3](rules/tooling-and-dependencies.md#r3), [R11](rules/tooling-and-dependencies.md#r11) |
| 2026-08-13~14 | 캐시 경계 초기화 채택·userId 키 전면 도입 기각 | [R13](rules/data-and-boundaries.md#r13) |
| 2026-08-14 | 문서 전체 의미 대조 기각·파일 존재 검사 범위 제한 | [R16](rules/tooling-and-dependencies.md#r16) |
| 2026-08-19~24 | 응답 호출 타입 인자 채택·parse 확대와 분리 | [R20](rules/data-and-boundaries.md#r20) |
| 2026-08-25 | 공유 DB 확인·분리 보류 | [R18](rules/data-and-boundaries.md#r18) |
| 2026-08-27 | 해당 Player의 imperative 제어·세션 후 서버 갱신 | [R4](rules/workflow-and-verification.md#r4), [R22](rules/data-and-boundaries.md#r22) |
| 2026-09-14 | 깨진 락을 pnpm이 넘긴다·「삭제 0줄」은 안전 신호가 아니다 | [R11](rules/tooling-and-dependencies.md#r11) |
| 2026-08-31 | R2 통합·자기참조 일괄 삭제 기각 | [R1](rules/tooling-and-dependencies.md#r1), [R21](rules/ui-and-browser.md#r21) |
| 2026-09-01 | 스키마 검사 범위를 절의 필드 언급에 한정 | [R16](rules/tooling-and-dependencies.md#r16) |
| 2026-09-07~08 | 시트 링크 이동의 포커스 복원만 제한 | [R25](rules/ui-and-browser.md#r25) |
| 2026-09-09 | 문서 검사 전면 금지 정정·R26 목적 우선 처방 철회·R항목을 조건부 기록으로 재분류 | [R16](rules/tooling-and-dependencies.md#r16), [R26](rules/workflow-and-verification.md#r26) |
| 2026-09-10 | hydration 경계를 `useSyncExternalStore`로 채택·서버 세션 주입과 라우트 그룹 분리 기각·R24 과적용 정정·squash로 갈라진 merge-base를 `-s ours`로 복구·squash 브랜치는 머지 후 삭제로 채택 | [R27](rules/ui-and-browser.md#r27), [R24](rules/ui-and-browser.md#r24), [R28](rules/workflow-and-verification.md#r28) |
| 2026-09-12 | 호출 0건을 죽은 선언으로 읽지 않기로 정정·design-check C1의 CRLF 사망 수리 | [R21](rules/ui-and-browser.md#r21) |
| 2026-09-21 | 로컬 산출물을 보는 검사를 빌드 게이트에서 분리 | [R30](rules/workflow-and-verification.md#r30) |
