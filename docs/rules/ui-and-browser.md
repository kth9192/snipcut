# UI·브라우저 규칙 기록

> 필요한 항목은 [규칙 색인](../rules.md)에서 고른다. 이 문서는 UI와 브라우저 관측에 관한 결정과 사례의 본문이며, 현재 디자인 값은 `/design.md`, 기술 제약은 `research.md`와 코드를 따른다.

<a id="r5"></a>

## R5 — 편집 단축키의 기본값

**분류: 조건부 결정.**

날짜 미기재: 뷰어에서 편집 store가 0/0인 상태로 o를 누르자 재생 위치가 2초 튀었다. isViwer=false는 호출부 누락 시 편집을 허용해 editable=false로 바꿨다.

결정은 **편집 능력을 명시한 호출부에만 허용**하는 것이었다. 모든 정책 플래그의 기본값을 false로 정하라는 일반 규칙은 아니다. 현재 마운트 경계는 research 「플레이어 경계」를 따른다.

<a id="r21"></a>

## R21 — 선언과 배선

**분류: 기술 사례·정정.**

2026-08-26: font-heading은 sans와 같은 값을 가리켰고 font-mono는 정의처가 없어 code·pre·kbd까지 영향을 줬다.

2026-08-31: **자기참조면 항상 삭제한다는 처방을 기각**했다. next/font가 바깥에서 실제 변수를 제공하는 경로도 있었다. checkDeadAlias는 theme 외부·next/font 정의처를 찾는 제한된 검사로 남겼다. 현재 배선 기준은 research 「다크·서체 배선」, 상세는 [기술 관측](../done/2026-09.md#research-evidence-history).

2026-09-12: **호출 0건이 곧 죽은 선언은 아니다.** `--space-*` 9개는 정말 아무도 안 썼지만 `--text-xs…2xl`은 저장소 안 `var()` 호출이 0건인데도 살아 있었다. Tailwind가 `:root, :host`에 깐 같은 이름을 `globals.css`가 뒤에서 덮고, `.text-sm`이 `font-size: var(--text-sm)`이라 **소비처가 바깥에 있다.** 지울 뻔했고 111곳이 한꺼번에 줄어들 참이었다. 2026-08-31의 next/font와 같은 모양이다 — 판정 기준은 저장소 안의 호출 수가 아니라 **정의처·소비처가 바깥에 있는가**이고, 컴파일된 CSS로 확정한다. 남은 결함은 plan.md 「디자인 시스템 감사」 #7.

<a id="r23"></a>

## R23 — CSS·접근성 선언과 실제 결과

**분류: 기술 사례.**

2026-08-31, tsc·eslint 통과 뒤 관측:

| 선언 | 결과 |
|---|---|
| aria-valuenow를 한 축에만 적용 | 일부 낭독 값이 갱신되지 않음 |
| scale-x-0와 인라인 transform | 별도 scale 속성과 합성돼 폭 0 |
| color-state/stage 오타 | bg-stage 미생성, 흰 크롬이 흰 지면에 놓임 |
| 임의 클래스 값의 공백 | 클래스가 분리돼 grid-template-rows 미생성 |
| generic div에 aria-label | 실제 버튼의 이름은 생기지 않음 |

해당 속성의 생성 CSS·접근성 트리로 구별했다. 모든 aria에 명시 role을 요구하는 규칙은 아니다. token sync가 코드에만 있는 stage를 놓쳐 양방향 대조·임의값 검사 등을 후보로 남겼지만 구현은 미합의였다.

<a id="r24"></a>

## R24 — 브라우저 패널의 정지·입력

**분류: 관측 사례.**

2026-09-07, 당시 패널에서 hidden=false·visibilityState=visible·hasFocus=true여도 rAF가 3초간 0프레임이었다. innerHeight·rect 0, 선언 opacity=1/computed=0, closed 뒤 남은 Presence도 관측했다. 캡처 전후와 트랜지션 제거를 비교했다.

영상 시간은 1015.89→1018.4초였지만 타임바는 초기값이었고 동기 seek만 작동했다. scaleX=0.0000765는 한 번 이상 진행한 증거였다. Return 이벤트는 target에 도착해도 key/code가 비었고 Enter는 다이얼로그를 열었다. ArrowDown은 정상 처리됐다.

2026-09-10, 같은 도구에서 셋을 더 봤다.

- **패널을 숨기면 뷰포트가 0×0이 되고 `read_page`가 빈 페이지를 준다.** 코드가 아니라 관측 환경이 비는 것이다. DOM은 살아 있어 JS로는 그대로 읽힌다 — 숨은 동안에는 그쪽으로 본다.
- **스크린샷이 `UnknownVizError`로 실패했다.** 치수·정렬 확인은 `getBoundingClientRect`로 대신했다.
- **키 표기는 `ArrowDown`이다.** `Down`은 이벤트가 아예 안 갔고 `ArrowDown`은 갔다. `Enter`는 도착하지만 **`code`가 빈 값**이고 `key`만 채워진다(09-07의 `Return` 관측과 같은 결이다). Radix는 `key`를 보므로 동작했다 — `e.code`를 읽는 코드였다면 여기서 갈렸을 것이다. **키가 안 먹으면 먼저 포커스 위치를 확인한다**: 트리거에 포커스가 없는 채로 보낸 `Enter`가 아무 일도 안 해서 처음엔 키 자체가 안 가는 줄 알았다.

**2026-09-10, 이 기록을 반대 방향으로 잘못 썼다.** `/`가 `app/loading.tsx`의 「loading」에서 안 나오는 것을 **패널 가시성 탓으로 두 번 짚었다.** 실제 원인은 hydration 실패였고(R27), Recoverable이라 클라이언트가 트리를 재생성하는 동안 fallback이 보인 것이다. 콘솔을 한 번 읽었으면 바로 나왔다. 위 관측들이 「관측 환경이 관측 대상을 멈춘다」는 쪽으로 모여 있어서, 같은 증상을 보고 코드가 아니라 환경을 먼저 의심했다.

> **화면이 안 뜨면 콘솔이 먼저다. 관측 환경 의심은 그다음이다.** 판정 순서가 뒤집히면 이 기록이 진단을 돕는 게 아니라 막는다.

이는 **특정 도구의 관측**이다. 모든 숨긴 브라우저의 정지, 캡처의 복구 효과, CSS 불일치의 원인을 일반화하지 않는다. 비교 시 도구의 문서화된 입력 방식과 뷰포트·실제 이벤트를 확인하는 참고 사례다.

<a id="r25"></a>

## R25 — 시트 종료와 해시 착지

**분류: 조건부 결정.**

2026-09-07~08: 계정 섹션 착지 직후 scrollY=1246/top=152였으나 2~4초 뒤 0/1398로 바뀌고 activeElement는 GNB 트리거였다. profile-form autoFocus도 별도로 작용해 원인 하나를 제거해도 남았다.

해당 시트의 **링크 이동에만** onCloseAutoFocus 복원을 막고 Escape 복원은 유지했다. 항상 차단은 키보드 위치를 잃고 preventScroll만 사용하면 포커스가 화면 밖에 남아 기각했다. [모바일 GNB](../done/2026-09.md#mobile-gnb). 다른 오버레이에도 이 처방을 자동 적용하지 않는다.

<a id="r27"></a>

## R27 — 정적 프리렌더와 세션 UI

**분류: 기술 사례·정정.**

2026-09-10, 홈에서 `Hydration failed`(Recoverable)가 났다. 첫 어긋남은 클라이언트에만 있는 저장 버튼 블록이었고, 증상은 에러가 아니라 **느림**으로 나타났다 — 클라이언트가 트리를 재생성하는 동안 `app/loading.tsx`가 보인다.

**뿌리: `/`가 정적 프리렌더(`○`)다.** `"use client"`에 `useSession()`을 써도 빌드 타임에 그려지고, **프리렌더에는 요청이 없으니 쿠키도 헤더도 없다.** 서버가 세션을 「모르는」 게 아니라 물어볼 대상이 없다. 증거는 사이드바 자리가 통째로 빈 것이었다 — `isLoading ? null : isLoggedIn ? 내클립 : DemoStrip`이라 `isLoggedIn=false`로 봤다면 `DemoStrip`이 나왔어야 한다.

**`isLoading` 가드 추가는 무효였다(실측).** 사이드바와 같은 형태로 걸고 다시 열었는데 첫 어긋남이 같은 자리 그대로였다. **가드로 쓰는 값 자체가 서버(`true`)와 클라(`false`)에서 갈리기 때문**이다. 어긋남이 하나만 보인 것은 React가 첫 지점에서 멈추고 보고하기 때문이고, 사이드바·GNB도 이미 같이 어긋나 있었다.

**채택: `useSyncExternalStore(subscribe, () => true, () => false)`.** 서버 스냅샷과 클라 스냅샷을 명시적으로 따로 받는 API라 「서버에선 모름, 클라에선 앎」이 그대로 표현된다. `subscribe`는 모듈 스코프에 두고 아무것도 구독하지 않는다. `hooks/useSession.ts`에서 `isLoading`을 이 값까지 늘리면 소비처는 한 줄도 안 바뀐다 — 홈·GNB·`/me` layout·큐레이터 프로필이 이미 `isLoading` 분기를 갖고 있다.

⚠️ **`useEffect` + `setState` 형태는 쓸 수 없다.** `react-hooks/set-state-in-effect`가 **에러**로 잡고 `pnpm check`에 eslint가 물려 있어 배포 빌드가 막힌다.

**기각 — 서버가 세션을 읽어 내려주기.** root layout에서 `headers()`를 부르면 정적이 **12개에서 4개로** 준다(실측). `/`·`/me/*` 넷·`/privacy`·`/terms`·`/_not-found`가 `ƒ`로 넘어간다. ⚠️ **`/sitemap.xml`·`/robots.txt`·`/opengraph-image`·`/icon.svg`는 안 끌려간다** — route handler 계열이라 root layout을 통과하지 않는다. 「sitemap의 캐시 전략이 깨진다」는 착수 전 추정은 여기서 반박됐다.

**기각 — `(public)` 라우트 그룹 분리.** `components/gnb.tsx`가 세션으로 아바타·익명 여부를 그리고 GNB는 root layout에 있어 공개 페이지에도 뜬다. 세션을 안 읽는 layout을 만들면 **그 아래 GNB가 다시 어긋난다** — 문제를 옮길 뿐이다. 라우트 그룹으로 정적·동적을 가르는 것은 **전역 세션 UI가 없을 때** 성립한다.

PPR은 정적 셸 + 동적 구멍이라 이 문제의 정답 형태지만 `next.config.ts`에 없고 실험 단계라 쓰지 않았다. 경위·기각 근거는 [홈 hydration](../done/2026-09.md#home-hydration).
