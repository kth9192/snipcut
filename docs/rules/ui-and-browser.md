# UI·브라우저 규칙 기록

> 필요한 항목은 [규칙 색인](../rules.md)에서 고른다. 이 문서는 UI와 브라우저 관측에 관한 결정과 사례의 본문이며, 현재 디자인 값은 `/design.md`, 기술 제약은 `research.md`와 코드를 따른다.

<a id="r5"></a>

## R5 — 편집 단축키의 기본값

**분류: 조건부 결정.**

날짜 미기재: 뷰어에서 편집 store가 0/0인 상태로 o를 누르자 재생 위치가 2초 튀었다. isViwer=false는 호출부 누락 시 편집을 허용해 editable=false로 바꿨다.

결정은 **편집 능력을 명시한 호출부에만 허용**하는 것이었다. 모든 정책 플래그의 기본값을 false로 정하라는 일반 규칙은 아니다. 현재 마운트 경계는 research 「플레이어 경계」를 따른다.

<a id="r21"></a>

## R21 — 서체 별칭 판단 정정

**분류: 기술 사례·정정.**

2026-08-26: font-heading은 sans와 같은 값을 가리켰고 font-mono는 정의처가 없어 code·pre·kbd까지 영향을 줬다.

2026-08-31: **자기참조면 항상 삭제한다는 처방을 기각**했다. next/font가 바깥에서 실제 변수를 제공하는 경로도 있었다. checkDeadAlias는 theme 외부·next/font 정의처를 찾는 제한된 검사로 남겼다. 현재 배선 기준은 research 「다크·서체 배선」, 상세는 [기술 관측](../done/2026-09.md#research-evidence-history).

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

이는 **특정 도구의 관측**이다. 모든 숨긴 브라우저의 정지, 캡처의 복구 효과, CSS 불일치의 원인을 일반화하지 않는다. 비교 시 도구의 문서화된 입력 방식과 뷰포트·실제 이벤트를 확인하는 참고 사례다.

<a id="r25"></a>

## R25 — 시트 종료와 해시 착지

**분류: 조건부 결정.**

2026-09-07~08: 계정 섹션 착지 직후 scrollY=1246/top=152였으나 2~4초 뒤 0/1398로 바뀌고 activeElement는 GNB 트리거였다. profile-form autoFocus도 별도로 작용해 원인 하나를 제거해도 남았다.

해당 시트의 **링크 이동에만** onCloseAutoFocus 복원을 막고 Escape 복원은 유지했다. 항상 차단은 키보드 위치를 잃고 preventScroll만 사용하면 포커스가 화면 밖에 남아 기각했다. [모바일 GNB](../done/2026-09.md#mobile-gnb). 다른 오버레이에도 이 처방을 자동 적용하지 않는다.
