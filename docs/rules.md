# 작업 규칙 및 회고

> 작업 중 발견된 교훈을 누적 기록. plan.md 작성 시 반드시 참조할 것.

---

## R1 — 의존성 업그레이드 순서: 프레임워크 먼저

**발생 상황 (Phase 2)**  
TypeScript를 Next.js보다 먼저 올렸다가 TypeScript 6이 Next.js 14와 호환되지 않아
설치 → 빌드 실패 → 5.x 롤백 순서로 불필요한 왕복이 발생했고 토큰 낭비로 이어짐.

**원칙**  
패키지 업그레이드 순서는 **의존성 계층의 위에서 아래로** 진행한다.

```
프레임워크 (Next.js)
    └─ 런타임 (Node.js, React)
          └─ 언어 도구 (TypeScript)
                └─ 타입 패키지 (@types/*)
```

- 프레임워크가 언어 버전의 지원 범위를 결정하므로, 프레임워크를 먼저 올린 뒤 언어 버전을 올린다.
- **이번 케이스 정답**: Next.js 15 업그레이드(Phase 3) 완료 → TypeScript 6 재시도 순서였어야 함.

**plan.md 작성 시 체크 항목**  
- [ ] 각 Phase의 패키지들이 서로 버전 제약을 갖는지 확인
- [ ] 제약이 있다면 상위 패키지를 앞선 Phase에 배치

---

## R2 — 작업 순서 최적화로 토큰 절약

**원칙**  
실패가 예측 가능한 경우 사전에 순서를 조정해 재작업을 방지한다.  
"해보고 안 되면 돌아오는" 접근은 토큰과 컨텍스트를 낭비한다.

**실천 방법**  
1. plan.md 작성 단계에서 각 Phase 간 버전 호환성 표를 미리 작성
2. "이 작업은 X가 완료돼야 의미 있다"는 선행 조건을 명시적으로 적기
3. 불확실한 호환성이 있으면 리스크 항목으로 등록하고, 해당 Phase 진입 전에 먼저 확인

---

## R3 — 빌드툴 자동 최적화는 라이브러리 호환을 먼저 확인

**발생 상황**  
`reactCompiler: true` 활성화 후 `Home`에서 "Rules of Hooks(훅 순서) 변경" 런타임 에러.
원인은 better-auth `useSession`(`useSyncExternalStore` 기반 외부 스토어 훅)과 React Compiler 충돌.
정적 린트는 우리 코드만 검사해 node_modules 내부 비호환을 못 잡음 → 런타임에야 발견.

**원칙**  
- 컴파일러·번들러 류 "자동 최적화" 기능은 **의존성 호환이 확인되기 전엔 켜지 않는다.**
- 핵심 의존성(여기선 better-auth)이 해당 기능 호환을 공식 보장하는지 먼저 확인.
- 이득(소규모 앱 메모이제이션)과 리스크(전역 깨짐·취약한 per-component 예외)를 견줘 결정.

**결정**: `reactCompiler` 비활성 유지. 상세 memory `react-compiler-better-auth-incompat`.

---

## R4 — 선결정 ✅ ≠ 구현 완료

**발생 상황 (커스텀 플레이어 컨트롤)**  
선결정 #1(play/pause = imperative `ref` + `onPlay`/`onPause` 동기화)·#5(autoplay 유지)에 ✅가 붙어 있었으나,
실제 코드는 controlled `playing` prop + 클릭이 직접 상태를 뒤집는 방식이라 desync 위험이 있었고 autoplay도 실제론 꺼져 있었음.
진척 점검 때 **코드와 대조해서야** 이탈을 발견.

**원칙**  
- 선결정의 ✅는 "방향이 확정됨"이지 "그 방식으로 구현됨"이 아니다.
- 구현 상태는 K-체크리스트(`[ ]`)로 별도 추적하고, 진척 점검은 **plan 체크박스가 아니라 코드와 대조**해 판정한다.

---

## R5 — 여러 맥락에 마운트되는 훅의 암묵적 store 전제 + 폴리시 플래그는 fail-closed

**발생 상황 (단축키 맥락 분리)**  
`useVideoHotkeys`가 편집 페이지·클립 뷰어 두 곳에 마운트되는데, 편집키가 `useVideoStore`의
`currentMin/Max`를 "채워져 있다"고 암묵 전제. 뷰어에선 store가 미충전(`0/0`)이라
편집키가 stale 값으로 오작동(`o`가 재생위치 2초 튐)하는 잠복버그가 있었음.
초기 수정안은 `isViwer`(기본 false=fail-open)라, 뷰어 호출부가 플래그를 깜빡하면 편집키가 그대로 샜음.

**원칙**  
- 훅이 특정 store/컨텍스트가 채워져 있다고 전제하면, 다른 마운트 지점에서 stale 데이터로 샌다. **필요한 능력은 명시 주입**(플래그·props)해 전제를 없앤다.
- 정책 플래그의 기본값은 **fail-closed**(기본 비활성)로 둔다. 깜빡한 호출부가 안전한 쪽으로 떨어지고, 기억할 지점이 한 군데(opt-in)로 준다. `isViwer=false`(fail-open)보다 `editable=false`(fail-closed)가 옳음.

---

## R6 — 문서의 "잔여" 메모는 착수 전 도구로 재검증

**발생 상황 (배포 준비)**
`done.md`에 오래 남아 있던 잔여 3건이 실제로는 이미 무효였음 —
`not-found.tsx` 부재·`Video.createdAt` 타입 불일치는 이후 작업에서 해소됐고,
`metadataBase` 미설정은 **애초에 문제가 아니었음**(OG 이미지가 절대 URL이라 경고가 발생하지 않음).
`next build` 한 번으로 판정 가능한 것을 문서만 보고 작업 후보로 올릴 뻔했음.

**원칙**
- 잔여 메모는 **작성 시점의 스냅샷**이다. 착수 전 코드·빌드·테스트로 현재도 유효한지 확인한다.
- 특히 "경고가 난다/설정이 없다"류는 **해당 도구를 실제로 돌려** 재현되는지부터 본다. 재현 안 되면 항목을 지운다(R4의 "체크박스 아닌 코드와 대조"를 문서 잔여에도 적용).
- 해소된 항목은 발견 즉시 문서에서 제거해 다음 사람이 같은 판정을 반복하지 않게 한다.

---

## R7 — nullable Prisma 컬럼을 select에 새로 넣으면 값은 `null`로 온다 (zod는 `.nullish()`)

**발생 상황 (큐레이터 bio)**
`User.description String?`를 `/api/curator/[id]` select에 `description:true`로 추가하자 프로필이 전부 "불러오기 실패".
컬럼이 비면 Prisma는 `undefined`가 아니라 **`null`을 반환**하는데, DTO zod가 `z.string().optional()`이라 `null`에서 throw(`.optional()`은 undefined만 허용). select에 넣기 전엔 키가 없어 `undefined`→통과였다가, 넣는 순간 `null`→깨짐.

**원칙**
- nullable 컬럼(`T?`)을 select/응답에 노출하면 값은 `null`. 경계 검증은 `.optional()`이 아니라 **`.nullish()`**(또는 `.nullable()`), 타입도 `T | null`. 같은 파일 `image: z.url().nullish()`가 이미 그 패턴이었다.
- 일반화: **"필드를 select에 새로 추가"는 undefined→null 전환을 부르는 스키마 변경**이다. 컬럼만 추가하고 파싱 경계를 안 보면 잠복. 실제 재현(`z.string().optional().parse(null)` → throw)으로 확인 후 수정(R6의 "가정 말고 도구로").
