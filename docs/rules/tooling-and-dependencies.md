# 도구·의존성 규칙 기록

> 필요한 항목은 [규칙 색인](../rules.md)에서 고른다. 이 문서는 도구·의존성에 관한 결정과 관측의 본문이며, 현재 기술 제약은 `research.md`와 코드를 따른다.

<a id="r1"></a>

## R1 — 의존성 업그레이드

**분류: 사례.**

Phase 2(날짜 미기재): Next.js 14보다 TypeScript 6을 먼저 올려 실패했고 5.x로 돌아왔다. 당시에는 Next 업그레이드가 선행 조건이었다.

2026-08-31: R2를 이 항목으로 통합했다. **프레임워크→React→TS라는 고정 순서를 모든 업데이트에 적용하지 않는다.** 실제 호환성 제약이 순서를 정한다.

<a id="r3"></a>

## R3 — Compiler와 훅 이름

**분류: 도구로 강제.**

2026-06-24~07-28: better-auth·useSyncExternalStore 전반을 오진했다. babel.transformSync로 본 compiler 출력은 systemStore()를 메모이제이션 분기에 넣었고 useVideoStore는 정상 호출했다. useSystemStore 개명 후 최상위 호출로 복구됐다.

2026-08-03: Zustand 훅의 use 접두사는 ESLint로 강제하는 쪽을 채택했다. create(...)와 create<T>()(...) 두 형태가 대상이다. 명명 규약은 eslint.config.mjs, 당시 버전 불일치 관측은 [기술 기록](../done/2026-09.md#research-evidence-history)에 있다. 이 사례는 라이브러리 비호환이 절대 없다는 증거가 아니다.

<a id="r11"></a>

## R11 — 취약 경로와 pnpm 설정

**분류: 조건부 결정.**

2026-08-03: audit 34건에서 런타임 경로와 개발 도구 체인을 구분했다. 기존 기록의 패치 버전은 Next 16.2.12·better-auth 1.6.25·postcss 8.5.25다. anonymous 전용이라는 판단은 08-06 Google 도입 이후의 근거가 될 수 없었다.

pnpm 11에서 package.json overrides는 --force에도 반영되지 않았고 workspace 설정에서 적용됐다. Already up to date와 lockfile의 overrides 부재가 구별 신호였다. 상위 범위를 넘긴 sharp는 별도 실호출로 검증했다. 현재 설정·재검토 조건은 research 「의존성 선택」, 당시 증거는 [보안 대응](../done/2026-08.md#dependency-audit).

2026-09-14: pnpm 12.4.1은 **깨진 락을 경고 한 줄로 넘긴다.** `0c8a2a5`가 락 문서를 덮지 않고 덧붙여 12.3.4 문서가 통째로 남았는데(`---` 넷), `Ignoring broken lockfile: multiple YAML documents`만 내고 빌드·배포가 통과했다. 여기서도 구별 신호는 에러가 아니라 침묵이었다. **락 diff의 「삭제 0줄」을 안전 신호로 읽지 않는다** — 버전을 올리는 변경에서 삭제가 없으면, 안 바뀐 게 아니라 덮였어야 할 것이 안 덮인 쪽을 먼저 의심한다. 그 커밋은 삭제 0줄을 근거로 안전하다고 적었다. 그리고 두 명령이 서로 다른 락을 쓴다 — `pnpm install`은 `@pnpm/exe`를 빼고 `--frozen-lockfile`은 도로 넣는다(25줄 차이, 둘 다 파싱·검증 통과, 각각 고정점). 배포 경로가 후자라 저장소에는 그쪽을 둔다. 경위는 `60bee20`.

<a id="r12"></a>

## R12 — 도구 통과의 범위

**분류: 원칙의 사례.**

2026-08-12~13: Prisma 잉여 키·응답 오타·트랜잭션 안의 client.user.delete가 tsc를 통과했다. 필수 FK의 SetNull은 validator가 경고와 valid를 함께 냈다. tsbuildinfo가 고친 오류를 재생한 사례도 있었다.

2026-08-21: pnpm dlx eslint는 저장소 9.39.4 대신 10.8.1을 받아 실패했다. 로컬 버전 검증에는 package script 또는 pnpm exec를 택했다. dlx 자체를 금지한 결정은 아니다.

미사용 변수 검사는 ESLint로 옮겼다. 첫 실행에서 죽은 import와 무시되던 CustomSpinner.className 두 건을 찾았다. rest 필드 제거 때문에 ignoreRestSiblings를 사용했고, pnpm strict의 직접 import 실패 후 Next config의 플러그인을 재사용했다. 이는 당시 배선 근거이며 새 설정의 정답을 고정하지 않는다.

<a id="r16"></a>

## R16 — 문서 검사 범위

**분류: 조건부 결정·정정.**

2026-08-14: 옛 필드명 인용 대조는 오탐 5/5, 상태 낱말 대조는 2/2였다. 앵커 검사는 내부 행 삭제를 놓쳤다. 현재 파일 존재 주장에 한정한 검사는 채택했다.

2026-09-01: research의 duration을 코드 블록에서 지워도 산문에 남으면 필드 검사가 통과했다. 절 전체의 언급 누락만 보는 한계를 유지했다.

2026-09-09 문서 정비: **「내용 대조는 원리적으로 불가·재제안 금지」는 철회**했다. 역사·미래·현재가 섞인 전체 의미 대조의 실패를 제한된 필드 검사까지 확대할 근거가 없었다.

현재 docs-check는 종료 표식·지정 경로·필드 언급·코드 표면을 보지만 합의의 진위, 구현 완료, 관계·인덱스 정합을 보증하지 않는다. 추가 검사 후보는 plan 「문서 검사 후보」에서만 관리한다.

<a id="r19"></a>

## R19 — 타입 검사의 사각지대

**분류: 기술 관측.**

당시 설치 버전에서 확인한 결과다. 새로운 TS·Prisma 조합의 보편적 보증이 아니다.

| 날짜·형태 | 관측 |
|---|---|
| 2026-08-14 Prisma include/where | 없는 키 단독은 잡았지만 유효 키와 동반하면 놓침. 삼항 여부와 무관. _count.select는 둘 다 검출 |
| 2026-08-19 스프레드 | 누락은 잡고 유입된 잉여 키는 놓침. 변수·콜백 반환 타입 모두 관측 |
| 2026-08-24 제네릭 콜백 | 타입 붙인 직접 객체와 달리 set<T>(() => 객체)의 잉여 키 통과. setQueryData의 pages/result 혼동도 통과 |
| 2026-08-31 생성물 | 루트 .prisma/client는 05-29 잔재였고 실제 import는 pnpm 내부. DB migrate 성공 뒤에도 duration 없는 생성물·서버 메모리가 남음 |
| 2026-09-01 응답 | duration 값 21/21은 맞았지만 스키마에 없어 parse 도입 시 제거될 상태였음 |
| 2026-09-09 계산된 키 | `{ [k]: v }`는 잉여 속성 검사를 건너뜀. 같은 자리에 직접 쓴 `{ bananaField: "asc" }`는 TS2353으로 잡혔다. Prisma `orderBy`를 쿼리 값으로 조립하려다 확인했고, 값의 유효성은 타입이 아니라 zod enum이 지키고 있었다 |
| 2026-09-18 타입 없는 변수 | 스토어 `initialVideoState`(표기 없는 변수)에 개명 전 키 `videoId`가 남아 `set()`에 넘겨도 통과했다. 잉여 속성 검사는 갓 만든 리터럴에만 걸린다. 08-12 `videoId`→`clipId` 개명 때 이 키만 빠져 `reset()`이 `clipId`를 못 지웠다. 선언에 `: VideoState`를 붙이자 같은 키가 TS2353으로 잡혔다 |

include 실패는 소비처의 never로 드러나기도 했지만 where는 후속 오류도 없었다. sitemap의 updateAt 오타와 올바른 duration이 각각 잘못된 키·낡은 생성물 때문에 런타임에서 실패했다. 08-31 당시 경로 색인은 Prisma 호출 13곳 중 8곳만 덮었다. **타입 통과나 경로 알림을 전수 검증으로 읽지 않는 근거**다.
