# 완료 이력 색인

> **과거의 선택과 관측을 찾는 문서다. 현재 상태의 정본은 아니다.**
> 기술·디자인 제약은 `research.md`, 작업 규칙은 `rules.md`, 활성 범위는 `plan.md`, 제품 방향은 `product.md`, 실제 값은 코드를 따른다.

## 읽기와 기록

- 필요한 사건을 아래에서 고르고 연결된 본문만 읽는다. 제목·관측 시점·찾을 근거로 검색한다.
- 본문의 「현재」·「해야 한다」·「잔여」는 **그때의 기록**이다. 지금 적용할 때는 현재 문서와 코드로 재검증한다. 서로 다른 시점의 처방이 달라도 과거 관측을 지워 맞추지 않는다.
- 새 기록에는 **검증 결과·외부 관측·기각 이유·여러 커밋에 걸친 결정 경위**를 남긴다. 단순 변경 내역은 커밋으로 찾는다.
- 같은 사건의 후속 관측은 한 절에 모으고 확인 날짜를 붙인다. 새 사건은 해당 시기 파일에 본문을, **이 색인에만** 행을 더한다. 시기 파일에 따로 목차를 두지 않는다 — 2026-09-21에 걷었다. 두 벌이 되면 한쪽만 갱신돼 실제로 7개 절이 시기 파일 목차에서 빠져 있었다. 표의 앵커는 순위가 아니므로 재정렬해도 바꾸지 않는다.

## Phase 완료 이력

| 시기 | 본문 |
|---|---|
| 2026년 상반기 | [초기 현대화·공유·브랜딩](done/2026-H1.md) |
| 2026년 7월 | [플레이어·배포·큐레이터 프로필](done/2026-07.md) |
| 2026년 8월 | [인증·데이터·디자인·프레임](done/2026-08.md) |
| 2026년 9월 | [피드·계측·GNB·홈 시연](done/2026-09.md) |
| 2026년 11월 | [빌드·배포·E2E 준비](done/2026-11.md) |

### 상반기 — 초기 현대화·공유·브랜딩

| 기록 | 찾을 근거 |
|---|---|
| [초기 현대화 — Phase 1~12](done/2026-H1.md#phase-summary) | 5월 요약표 원문. 초기 이력의 유일본 |
| [Phase D — 디자인 시스템 구현](done/2026-H1.md#phase-summary) | 6월 2일 당시 팔레트·컴포넌트 전환 기록 |
| [SWR → React Query](done/2026-H1.md#phase-summary) | 서버 상태 전환의 요약 기록(`d4036e4`) |
| [Phase 12 — 단방향 데이터 흐름 정리 (세부)](done/2026-H1.md#phase-12) | 초기 단방향 데이터 흐름 기록(원문 보존) |
| [Phase U — 의존성 업그레이드 (세부, 2026-06-17)](done/2026-H1.md#phase-u) | timeupdate·localhost 봇월·Prisma 전환 당시 제약 |
| [Phase A — 백엔드/코어 (세부, 확인 2026-06-23)](done/2026-H1.md#phase-a-core) | 초기 데이터·TTL·공개 범위 결정과 확인 |
| [Phase A — 프론트: 토글 UI + 공유 뷰어 (2026-06-24)](done/2026-H1.md#phase-a-viewer) | publish-on-share·상세 라우트 키의 선택 근거 |
| [디자인 — 메인 워크스페이스 정체성 (2026-06-24)](done/2026-H1.md#home-identity) | 도구 우선·Editorial 채택, Friendly Clip 기각 |
| [Phase A — 프론트: `/explore` 갤러리 (2026-06-29)](done/2026-H1.md#explore-gallery) | 카드 정보·더보기·당시 업로더 제외 근거 |
| [Phase A — 프론트: `/privacy` + 푸터 + 리브랜딩 (2026-06-29)](done/2026-H1.md#privacy-brand) | Snipcut 이름·워드마크·진입점과 공간 책임 |
| [공개 페이지 디자인 폴리시 — D0~D6 (2026-06-30)](done/2026-H1.md#public-design) | 공개 표면 정비의 계기·라이트 결정·검증 |

### 7월 — 플레이어·배포·큐레이터 프로필

| 기록 | 찾을 근거 |
|---|---|
| [axios 401 인터셉터](done/2026-07.md#phase-summary) | 7월 2일 세션 만료 처리의 요약 기록(`0382d9b`) |
| [편집 타임라인 인터랙션 (2026-07-02)](done/2026-07.md#timeline) | max−2초 프리뷰·표시와 탐색의 경계 |
| [Phase J — 키보드 단축키 (2026-07-02)](done/2026-07.md#phase-j) | Enter 저장·숫자키 제외·ref 리프트 기각 비교 |
| [API 에러 응답 계약 통일 + 저장·뮤테이션 실패 피드백 (2026-07-06)](done/2026-07.md#api-errors) | 서버 오류 계약·저장 실패 피드백의 당시 기록 |
| [커스텀 플레이어 컨트롤 — iframe 포커스 트랩 제거 (2026-07-06)](done/2026-07.md#player-controls) | iframe 포커스·autoplay 관측과 선언/구현 이탈 |
| [단축키 맥락 분리 + 시크 클램프 + 현재시간 리드아웃 (2026-07-20)](done/2026-07.md#hotkey-context) | 뷰어의 store 전제 오류·fail-closed 실물 확인 |
| [Phase P — 데모 배포 (2026-07-20)](done/2026-07.md#phase-p) | 배포 베이스라인·동일 DB 수용·스모크 결과 |
| [배포 검증 UX 결함 V-1·V-2 (2026-07-20)](done/2026-07.md#deploy-ux) | 공개 토글 피드백·OG 메타데이터 실측 |
| [V-3 즉시 개선 — 뷰어 원본 링크 + 생성일 (2026-07-20)](done/2026-07.md#source-date) | 원본 딥링크·시간대 고정 근거·실서버 검증 |
| [API 성공 응답 봉투 통일 (2026-07-22)](done/2026-07.md#response-envelope) | 항상-200·판별 유니온을 기각한 이유 |
| [Phase G — G-1b 닉네임 편집 + G-2 작성자 API (2026-07-22)](done/2026-07.md#phase-g-profile-api) | 닉네임 갱신·작성자 API 검증 |
| [Phase G — G-3 도착지 프로필 (2026-07-24)](done/2026-07.md#phase-g-server-profile) | 서버 전환 이유·공개 클립 0개 404 기각 |
| [📖 배경 서사 아카이브 (plan.md에서 이관, 2026-07-27)](done/2026-07.md#background-story) | A+J 최소 데모 서사·cron·내 프로필 재구성 |
| [Phase G — G-1a 익명 기본 닉네임 자동생성 (2026-07-28)](done/2026-07.md#phase-g-generated-name) | 미설정 상태 제거·폴백과 상수 이동 기각 |
| [Phase G — G-4 통로 연결 (2026-07-28)](done/2026-07.md#phase-g-links) | 선행 제약 재검증·레이아웃 함정·통로 확인 |
| [G-3 잔재 — 죽은 데이터 경로 처분 (2026-07-31)](done/2026-07.md#phase-g-cleanup) | 경계 소멸 판정·더보기와 상태 화면 검증 |
| [Phase G — G-5 bio 편집 경로 (2026-07-31)](done/2026-07.md#phase-g-bio) | 폼 통합 근거·bio 왕복 검증 |

### 8월 — 인증·데이터·디자인·프레임

| 기록 | 찾을 근거 |
|---|---|
| [내 프로필 재구성 — `/settings` → `/me` (2026-08-13)](done/2026-07.md#background-story) | 배경 서사에 이어 쓴 추가 기록. 가드·브라우저 검증 |
| [당시 Phase 요약표 — 8월](done/2026-08.md#phase-summary) | 이전 색인의 원문 보존. 완료일·미검증·보류 표기도 당시 기록 |
| [🏁 Phase G 종료 (2026-08-03)](done/2026-08.md#phase-g-closed) | Phase G 당시 선결정 모음 |
| [`convertIndicatorFormat` 자릿수 통일 (2026-08-03)](done/2026-08.md#time-format) | 맨 앞 단위만 패딩하지 않는 근거·경계값 검증 |
| [플레이리스트 페이지 URL 거부 (2026-08-03)](done/2026-08.md#playlist-url) | 플레이리스트 거부·대안 기각·vitest alias 관측 |
| [폴백 썸네일 — SVG 에셋 → 컴포넌트 (2026-08-03)](done/2026-08.md#thumbnail-fallback) | 실패 설명 대신 브랜드 마크를 택한 이유 |
| [브랜드 락업 + 루트 og:image (2026-08-03)](done/2026-08.md#brand-og) | 디스크립터 선택·Satori 폰트/색 제약 |
| [저장소·도메인 이전 + 앱 주소 단일화 (2026-08-03)](done/2026-08.md#domain-url) | Vercel 이름 할당·인증 URL 환경변수 실측 |
| [의존성 취약점 34건 → 0건 (2026-08-03)](done/2026-08.md#dependency-audit) | 취약 도달 경로·override 위치·기각안 |
| [기본 탐색 — 제목 검색 (2026-08-05)](done/2026-08.md#title-search) | 타이프어헤드·폼 라이브러리 기각·stale 빌드 |
| [🏁 Phase R — 계정 승격 (익명 → Google) · 종료 (2026-08-06)](done/2026-08.md#phase-r) | 계정 승격 기각안·구글 콘솔·DB 검증 |
| [좋아요 (2026-08-06 ~ 2026-08-12)](done/2026-08.md#likes) | 범위 축소·자기 좋아요 허용·타입 사각지대 |
| [승격 이관에 좋아요가 빠져 있었다 (2026-08-13)](done/2026-08.md#like-transfer) | 이관 순서·롤백 검증·고아 0건의 한계 |
| [B-0 — 익명 이탈 경로 통합 (세부, 2026-08-14)](done/2026-08.md#anonymous-exit) | 익명 이탈 합의 변경·기각안·브라우저 검증 |
| [Phase B — 북마크 (세부, 2026-08-14 ~ 08-19)](done/2026-08.md#bookmarks) | 북마크 검증 3라운드·기각 7건·응답 경계 |
| [`/me` 허브-스포크 분리 (2026-08-21)](done/2026-08.md#me-hub) | 허브·스포크 분리의 기각안과 실측 |
| [용량 — 목록 커서 페이지네이션 (2026-08-24)](done/2026-08.md#pagination) | 커서 체인·낙관적 갱신·검사 한계 |
| [시드 콘텐츠 — 구간을 유튜브 히트맵에서 뽑았다 (2026-08-25)](done/2026-08.md#seed-content) | 히트맵 수집 제약·시드 선정·공유 DB 장애 |
| [시드 2차 — 손으로 정할 구간을 없앴다 (2026-08-25)](done/2026-08.md#seed-second) | 국내 채널 히트맵 관측·prune 멱등 검증 |
| [GNB 세션 깜빡임 — 고친 건 거짓 UI지 시프트가 아니다 (2026-08-25)](done/2026-08.md#session-flash) | 거짓 UI와 시프트 구분·서버 세션 안 기각 |
| [디자인 시스템 — 검사 기계화 (2026-08-26)](done/2026-08.md#design-check) | 검사 등록 전 반증·무효 별칭 판정·라벨 이관 기각 |
| [디자인 시스템 — 언어를 정했다 (2026-08-26)](done/2026-08.md#design-language) | 스킬 비교·라이트 선택·기각안·대비 실측 |
| [스킬 설치 — 저장소를 옮겨도 살아남게 (2026-08-26)](done/2026-08.md#skill-install) | skills CLI·갱신 범위·추가 스킬 기각 |
| [팔레트 전환의 잔여 — 예외 하나가 예외가 아니었다 (2026-08-26)](done/2026-08.md#palette-followup) | react-range 색 보간·OG 동기·mono 무배선 |
| [팔레트 — 왜 하필 그 값인가 (2026-08-26~27 · 09-12 이관)](done/2026-08.md#palette-why) | 색역 clip·대비 천장·경계값 회피·무채색 근거·mono 실측 (`design.md`에서 이관) |
| [지면 무채색 시험 (2026-08-27)](done/2026-08.md#neutral-palette) | 유채색 실측·기각 근거 정정·무채색 확정 이유 |
| [세션 갱신 — 진단이 두 번 뒤집혔다 (2026-08-27)](done/2026-08.md#session-refresh) | auth 경계 선택·쿠키/await·브라우저 검증 |
| [색인 가능성 — `robots`·`sitemap` (2026-08-27)](done/2026-08.md#indexability) | disallow/noindex 구분·헤더 선택·실서버 검사 |
| [`rules.md` 「코드 표면」 열 + `docs-check` 검사 3 (2026-08-27)](done/2026-08.md#rule-surfaces) | 코드 표면 색인·글롭 범위·반증 실행 |
| [상세에 플레이어 크롬 — `clip-stage`·`clip-timebar`·`volume-slider` (2026-08-28)](done/2026-08.md#player-chrome) | 시나리오로 찾은 결함·부분 적용 실패·stdin |
| [크롬을 오버레이로 — 배치를 세 번 뒤집었다 (2026-08-28)](done/2026-08.md#chrome-overlay) | 배치 세 번 변경·대비와 바탕·Player 경계 |
| [항상 프레임 — 크롬을 영상 밖으로 (2026-08-31)](done/2026-08.md#always-frame) | 사용자 스펙·기각 넷·헤드리스 기하·R23 |

### 9월 — 피드·계측·GNB·홈 시연

| 기록 | 찾을 근거 |
|---|---|
| [당시 Phase 요약표 — 9월](done/2026-09.md#phase-summary) | 이전 색인의 원문 보존. 완료일·미검증·보류 표기도 당시 기록 |
| [계측 주석 — 막대는 비율만 말하고 규모는 텍스트가 말한다 (2026-09-01)](done/2026-09.md#clip-annotation) | 막대/텍스트 역할·배치 기각·duration 관측 |
| [피드 뼈대 ⓐ — `shouldPlay`가 필요 없었다 (2026-09-02)](done/2026-09.md#feed-frame) | ±0/±1 가설·액션줄 배치·재생 신호 판단 |
| [🏁 비로그인 저장 — 비어 있던 건 화면이 아니라 할 수 있는 일이었다 (2026-09-22)](done/2026-09.md#non-login-save) | 첫 화면 실측이 항목 이름을 뒤집은 것·선재 결함 진단·검증 넷·query-core `hasListeners`와 better-auth `fetch` 포획 실측·공유 DB 잔여 0건·「나가기」 뒤 미확정 관측 |
| [`/explore` 피드 전환을 안 샀다 — 실물이 판정했다 (2026-09-03)](done/2026-09.md#explore-feed-rejected) | 그리드 유지·thrash/볼륨 기각·짧은 화면 |
| [🏁 발견 표면 종료 — 확인 둘과 그것이 드러낸 것 (2026-09-03)](done/2026-09.md#discovery-closed) | 한글 폴백 폭·홈 볼륨·문서와 코드의 어긋남 |
| [🏁 GNB·탐색 IA + `/me` 구조 — 계획서를 두 곳에서 안 따랐다 (2026-09-04 · 검증 09-07)](done/2026-09.md#gnb-ia) | 메뉴 이름·계정 항목 기각·접근성·관측 환경 |
| [시간이 보이게 됐다 — 나흘 전 규칙을 뒤집었다 (2026-09-07)](done/2026-09.md#visible-time) | mono와 tabular-nums·합격 기준이 바뀐 이유 |
| [🏁 모바일 GNB — 시트로 접었다 (2026-09-07~08)](done/2026-09.md#mobile-gnb) | 전환 폭·cn·해시/포커스·계정 정리 검증 |
| [홈 1단계 — 시연 목록 (2026-09-08)](done/2026-09.md#home-demo) | 시연 목록 실측·빈 상태·모바일 잔여·검증 기록 |
| [제품 방향 검토 — 초기 선택과 재판단 (2026-09-09 정리)](done/2026-09.md#product-direction-history) | 초기 확장 순서·외부 경로 기각·홈 판단·기술 가정 |
| [기술 관측 — research 근거 이관 (2026-09-09)](done/2026-09.md#research-evidence-history) | 인증 내부·외부 설정·길이·서체·GNB의 당시 근거 |
| [🏁 홈 2단계 — 배치를 열었다가 닫고 세로 리듬만 줄였다 (2026-09-09)](done/2026-09.md#home-mobile-rhythm) | 기각 셋·세로 예산 실측·추정이 빗나간 두 곳·미검증 둘 |
| [🏁 홈 hydration — 서버가 세션을 알 수 없는 자리였다 (2026-09-10)](done/2026-09.md#home-hydration) | 정적 12→4 실측·기각 셋·`useSyncExternalStore` 채택·린트가 막은 첫 제안 |
| [🏁 정렬·필터와 duration 필수화 — 같이 닫았다 (2026-09-09~10)](done/2026-09.md#clip-list-and-duration) | 푸시가 적용한 마이그레이션·201이 duration 증거·기각 넷·`axis` 근거 교체·페어 방식 위반 |
| [🏁 디자인 문서 정비 — 선언이 코드보다 앞서 있었다 (2026-09-10~11)](done/2026-09.md#design-doc-repair) | Tailwind 컴파일 실측·검사 E 판정 설계·기각 셋·틀렸던 판정 넷 |
| [🏁 타입 스케일 — 이름표 두 벌이 겹쳐 있었다 (2026-09-14)](done/2026-09.md#type-scale) | 행간은 비율이라 안 깨졌다·재정의가 덮고 있던 iOS 줌·기각 둘·검사를 안 넣은 판정 |
| [🏁 포커스 링과 reduced-motion — 감사의 마지막 둘 (2026-09-14)](done/2026-09.md#focus-ring-reduced-motion) | 링이 세 갈래였다·인라인 style이 만든 예외·Radix 언마운트 A/B·로더 예외 검증·기각 둘 |
| [🏁 컴포넌트 디렉터리 — 축을 고른 건 `/me`가 빠져나갔기 때문이다 (2026-09-14)](done/2026-09.md#component-dir-axis) | 미결 질문의 소멸·표면별 기각 둘·단일 부모 8/22 실측·페어 예외·docs-check가 잡은 것 |
| [🏁 저장 성공 토스트 — 없던 신호가 판단을 오염시키고 있었다 (2026-09-15)](done/2026-09.md#save-toast) | `line-clamp`가 flex 부모에서 죽는 것·2줄 한계 38자 실측·자르기는 호출부와 컴포넌트 둘 다·틀린 판정 기준 |
| [🏁 시연 목록 철거 — 이도 저도 아닌 자리를 닫았다 (2026-09-16)](done/2026-09.md#demo-strip-removed) | 진단 넷으로 쪼갠 것·기각 둘·피드형 홈을 막은 데이터·loadClip 소멸의 파급(clipId 가드·videoTitle)·되살아난 항목 |
| [🏁 내 클립 페이지 — 커서를 떼고 페이지네이션으로 (2026-09-15~16)](done/2026-09.md#my-clips-offset) | 근거 없던 커서·계층이 함께 움직이는 이유·`Route`가 실제로 검사하는 것·컨트롤 상시 노출 판정·검증 중 실제 클립 삭제와 복구 한계 |
| [🏁 홈 목록 철거 — 일 셋을 겸하던 자리가 비었다 (2026-09-15)](done/2026-09.md#home-list-removed) | 근거가 이사한 경로·`DemoStrip`을 남긴 이유·비시드 공개 실측(4로 셌으나 옮겨 둔 시드 — 실제 0)·에이전트가 과장한 도달 불가 |
| [🏁 공유를 메뉴 안으로 — 예고는 문구가 한다 (2026-09-15)](done/2026-09.md#share-in-menu) | 되물음이 갈림을 바꾼 것·기각 셋·`asChild`가 아이콘을 지운 기제·`icon-xs`가 바닥인 근거·메뉴 폭 실측·페어 위반 |
| [🏁 내 클립 라우트를 `/api/video/my`로 옮겼다 (2026-09-14)](done/2026-09.md#my-route-move) | 새로 파려다 본 인증 우회(R29)·401/405 실측·이름 불만을 중복 구현으로 풀 뻔한 것·absolute 카드가 flex에서 사라진 건 |
| [디자인 기준 통합 — 별도 문서를 유지하는 안을 기각 (2026-09-16)](done/2026-09.md#design-source-consolidation) | 복사본 검사를 유지 근거로 삼지 않기로 함·스탬프 확대 기각·직접 실행과 훅 검증의 구분 |
| [내 클립 카드 — 형태를 정하며 기각한 여섯 (2026-09-14~16)](done/2026-09.md#my-clip-card-rejections) | 기각 여섯·「채움=상태, 윤곽=계측치」를 아이콘 종류로 가른 것·틀린 근거로 맞은 결론·`<Link>` 중첩 실측 |
| [문서 완료 게이트 검증 (2026-09-16)](done/2026-09.md#doc-review-gate) | 미검증·수정 후·스테이징·커밋 누락 시험·독립 검토·자동 초기화 미연결 |
| [🏁 내 클립 미리보기 — 공개 상세를 재사용하지 않았다 (2026-09-16~17)](done/2026-09.md#my-clip-preview) | 되물음이 겨눈 재사용 전제·기각 일곱·서버 prop 스위치가 안 움직인 이유·뒤로/앞으로 옛 값 실측과 `refresh`의 틈·R29 재발 직전·`typedRoutes` 생성 타입·카드 링크 셋 |
| [🏁 공개 목록 — 검색·정렬 (2026-09-17~18)](done/2026-09.md#public-list-sort) | `sort` 하나로 방향까지 담은 이유·길이 정렬/필터 기각·즉시 적용 → 수동 제출·Radix Select 숨은 select의 `useEffect` 지연·`safeParse` 폴백이 `curatorId`를 푼 사례·인기순 `likeCount` 임시 검증 |
| [🏁 저장 후 이름 칸 비우기 (2026-09-18)](done/2026-09.md#clip-name-reset) | 서버 중복 검사 기각·비제어 유지 이유(`f28fd59`)·문자열 ref가 옛 이름을 다시 보내던 틈·브라우저 도구 `Return` 키 |
| [새로 자르기 — 고치기가 아니라 만들기 (2026-09-18)](done/2026-09.md#recut) | 「09-16 합의」 정정·기각 아홉(수명주기·홈 경유·딥링크·모드·모달·복사·카드 입구·`videoUrl` 제거·`clipId` 가드)·`t` 0/21 실측 |
| [🏁 저장 주소 정규화 — 요청을 `youtubeId`로 (2026-09-18)](done/2026-09.md#save-url-normalize) | 스키마 둘 기각(과대평가 정정)·문구 하나로 합침·`tsc`가 못 잡은 필드 누락·`t=90` 저장 실측 |
| [스킬을 경로로 읽기로 했다 — 자동 발견을 포기한 대가 (2026-09-21)](done/2026-09.md#skill-location) | 08-26 `--copy` 처방을 뒤집은 이유·11일간 죽어 있던 실측·`shadcn` `allowed-tools` 사문화·검사 I의 위치 기각과 R15 반증 둘. 09-23 뒤집음: 정션 경유 자동 로드·검사 I 링크 판정·`web-design-guidelines` 제거 |
| [🏁 Next.js 보안 패치 — override가 방향을 뒤집었다 (2026-09-21)](done/2026-09.md#next-security-patch) | audit 25→23→22 실측·머지로 줄어드는 건 critical 2뿐이었다는 것·override가 위로 당기다 아래로 붙드는 쪽으로 뒤집힌 기제·이미지 최적화 21011→14251 양쪽 동일·`find` 배선 생존·R11 락 신호 셋·Windows RCE 가설 미검증 |
| [🏁 override 18줄 → 5줄 — 늘리기만 하고 지울 줄은 안 봤다 (2026-09-21)](done/2026-09.md#override-debt-repaid) | 통째로 비워보는 `--lockfile-only` 실험이 13줄을 불필요로 판정한 것·같은 날 오후에 놓친 이유·메이저 넘김이 둘에서 하나로 준 것(`@hono/node-server` 1.x 해소선)·락이 +14/-26으로 거의 안 움직인 의미 |
| [🏁 audit 22건 → 0건 — 낡은 건 패키지가 아니라 바닥값이었다 (2026-09-21)](done/2026-09.md#audit-zero-again) | override 바닥값이 한 칸씩 낡아 쌓인 것·런타임 도달 판정 두 방법이 다 실패한 경위(.nft.json은 번들을 못 잡고 why --prod는 선언 그래프)·`shadcn`이 dependencies에 있던 것·`@ttsc/graph` 유령 잔류·`deepmerge-ts` 메이저 넘김 실측 |
| [아바타 — 구글 프로필 사진을 기각했다 (2026-09-21)](done/2026-09.md#avatar-google-picture-rejected) | 교차 추적이 기각 사유·저장소/마이그레이션 불필요였던 비용 정정·`profile` 한 단어면 자동 저장·`updateUserInfoOnLink` 닉네임 재굴림 함정·「가져오되 저장 안 함」 기각·`picture` never guaranteed·URL 수명 미확정 |
| [슬라이더 썸 포커스 — 동시발화 전제 정정 (2026-09-21 인계)](done/2026-09.md#slider-focus-observation) | Claude 실측 인계·seek 완료 후 양성 대조·ARIA role 억제·키 주입과 탐색 지연의 검사 한계 |
| [정렬 「남은 공개 표면들」을 닫았다 — 이름이 비용을 숨기고 있었다 (2026-09-22)](done/2026-09.md#sort-remaining-closed) | 공개 표면은 이미 끝나 있던 것·`/me/liked`·`/me/bookmarked`의 `orderBy` 하드코딩·「담은 순서」 약속과 축의 모호함·재개 조건 `—`가 「싸다」가 아니라는 교훈 |
| [🏁 `(public)` 라우트 그룹 — 묶은 건 다섯뿐이다 (2026-09-22)](done/2026-09.md#public-route-group) | 홈을 루트에 남긴 이유와 기각·공통 레이아웃 이득이 없던 것·Windows에서 디렉터리째 `git mv`가 막히고 파일 단위로는 통과한 것·`.next/types` 생성물 오류·문서 참조 3곳 |
| [eslint 10 — 막은 건 `eslint-plugin-react`가 아니었다 (2026-09-22)](done/2026-09.md#eslint-10-probe) | react version 탐지 우회 뒤 최종 차단점은 config-next의 babel 파서였던 것·import/JSX a11y peer 헛경보·6줄 프로브로 130파일 통과·지금 올리지 않는 비용 셋·재개 조건 |
| [🏁 킬링파트 — K-pop 시드 (2026-09-24)](done/2026-09.md#kpop-seed) | 짧아도 MV·How Sweet 구간 수정·리센느 밈 조사(패러디였던 대표 영상)·BAD 챌린지·LEMONADE와 평평했던 Supernova/Whiplash·시드 날짜 분산 B안·히트맵 유무가 조회수로 안 갈린 것·안 쓴 측정값 |
| [🏁 계측 막대 강화 — 먼저 폭이 줄어 있었다 (2026-09-25)](done/2026-09.md#measure-bar-boost) | `mx-auto`가 stretch를 꺼 120px로 줄어 있던 것·50% 우연이 만든 「가운데 장식」 오독과 양 끝 눈금·시안 넷 중 B+C 채택과 기각한 정렬안 |

### 11월 — 빌드·배포·E2E 준비

| 기록 | 찾을 근거 |
|---|---|
| [🏁 빌드 마이그레이션을 Production으로 한정 (2026-11-16)](done/2026-11.md#migrate-prod-only) | Preview·로컬 빌드가 운영 DB를 마이그레이션하던 배선·P1002·기각한 대시보드/셸 조건·`.env`의 `VERCEL_ENV="production"`·`[SENSITIVE]` 자리표시자·세 환경 검증 로그·pooler로 붙었다가 direct로 되돌린 DATABASE_URL |
| [🔬 E2E용 로컬 DB 프로브 (2026-11-20)](done/2026-11.md#e2e-local-db-probe) | 운영 DB 대신 compose Postgres + 공식 wsproxy·Neon 가이드의 개인 프록시 이미지·`/v1` 경로와 드라이버 설정 셋·환경변수 우선순위 실측·기각한 Neon 브랜치/adapter-pg·WSL 손상과 가상 머신 플랫폼 |
| [🏁 E2E 골격과 시나리오 S1~S6 (2026-11-23)](done/2026-11.md#e2e-scenarios) | `pnpm e2e` 구성·S1~S6 판정·망가뜨리기 M1~M4 결과·soft 404 발견과 loading.tsx 원인 실험·test-results 기본 위치·webServer/globalSetup 순서 미규정 |
| [🏁 북마크·좋아요 정렬·검색 — 관계 정렬과 id 커서 (2026-11-16~17)](done/2026-11.md#saved-list-sort-search) | 이름순(관계 필드)+북마크 id 커서의 페이지 경계 실측 20+5·DB 직접 정렬과 일치·인기순을 뺀 이유·흔적 없는 북마크 실측법·tie-break 미관측 |
| [🏁 인증 속도 제한 켜기 (2026-11-24~25)](done/2026-11.md#auth-rate-limit) | `disableIpTracking`이 속도 제한까지 끄던 것·기각한 DB 저장소/Upstash/`VERCEL` 조건·프리뷰 `INVALID_ORIGIN`·운영 세션 IP 빈 문자열과 헤더 위조 6회 429 실측·남은 테스트 익명 계정 |
| [🏁 프로필 서버 검증 (2026-11-25)](done/2026-11.md#profile-server-validation) | `/update-user`가 body를 안 보던 것·기각한 `validator.input`/DB 훅·`image` 거부 결정·before 훅 body 병합 때문에 `.strict()`가 필요한 이유·Windows curl 한글 인코딩·운영 400/200 실측 |
| [🏁 목록 밖 행을 커서로 받지 않는다 (2026-11-26)](done/2026-11.md#cursor-scope) | Prisma 7.10 커서 서브쿼리가 where를 안 보는 SQL·공개 피드 비공개 존재 오라클·좋아요 이름순 제목 위치 오라클·`skip: 1` 부작용·기각한 keyset·E2E S8이 잡은 빠진 bookmarked·운영 0건 실측 |
| [🏁 안 쓰는 계정 엔드포인트 차단·OAuth 토큰 암호화 (2026-11-26)](done/2026-11.md#account-endpoints) | 계정·토큰 엔드포인트 소유자 바인딩 점검·익명 `/link-social` 엇갈림·`disabledPaths`의 앞 `/` 정확 비교·`encryptOAuthTokens`가 idToken은 안 덮는 것·Neon 콘솔로 토큰 형태만 본 운영 확인 |
