#!/usr/bin/env node
// 디자인 검사 — 코드의 금지 패턴·별칭·OG 팔레트·공통 UI 규약을 확인한다.
//
// 왜 스킬이 아니라 여기 있는가: hallmark를 걷어내자 `hallmark audit`이 같이 나갔다.
// 스킬에 매달린 검사기는 스킬을 지우는 순간 동반 자살한다. AGENTS.md 「기계로 강제할
// 수 있는 규칙은 문서가 아니라 린트·테스트로 옮긴다」 — `docs-check.mjs`와 같은 계약이다.
//
// 계약: 위반은 stderr + exit 2. Claude Code는 exit 2일 때만 stderr를 모델 컨텍스트로
// 되돌려준다 — exit 0으로 출력하면 아무도 읽지 않는다(`rules.md` R12).

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MODE = process.argv[2] ?? "--all";

const violations = [];
const fail = (rule, message) => violations.push(`[${rule}] ${message}`);
// ⛔ CRLF를 걷지 않으면 C1이 영구히 죽는다 — `core.autocrlf=true`에 `.gitattributes`가
// 없어 작업본은 전부 CRLF인데, 블록·줄 단위 정규식은 `\n`을 기대한다. 2026-09-12에
// 실측: C1이 「Exports의 css 블록을 못 찾았다」만 내며 대조를 한 번도 못 하고 있었다.
const read = (rel) =>
  readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");

// node_modules·.next를 거르는 게 아니라 애초에 안 들어간다 — 저장소 전체를 recursive로
// 훑으면 node_modules를 먼저 다 걷고 버리는 낭비가 된다.
const SRC_DIRS = ["app", "components", "features", "hooks", "lib", "stores"];

function sources(ext) {
  const out = [];
  const walk = (rel) => {
    for (const name of readdirSync(path.join(ROOT, rel))) {
      const child = `${rel}/${name}`;
      if (statSync(path.join(ROOT, child)).isDirectory()) walk(child);
      else if (ext.test(name)) out.push(child);
    }
  };
  for (const dir of SRC_DIRS) walk(dir);
  return out;
}

/** `--post-edit`에서만 값이 있는 **경로 집합** — 이번 편집이 건드린 것만 본다는 뜻.
 *  `null`이면 전체 모드다. 한 `apply_patch`가 파일 여럿을 담을 수 있어 Set이다. */
let TARGET = null;
const scope = (files) => (TARGET ? files.filter((f) => TARGET.has(f)) : files);

// ── 검사 A — 금지 클래스 ────────────────────────────────────────────
// `transition-all`: 무엇이 전이되는지 안 적으면 레이아웃 속성까지 딸려 간다.
// `font-heading`: `--font-sans`의 별칭이라 영원히 무효 클래스다(공통 타이포 규약).
//
// ⚠️ 대상이 .tsx뿐인 건 의도다. .css에는 `@apply transition-all`이 0건이고(실측
// 2026-08-26), globals.css 주석이 `font-heading`을 *설명*하느라 언급하므로 넣으면 오탐이다.

const BANNED = [
  [/\btransition-all\b/, "transition-all — 전이할 속성을 명시할 것"],
  [
    /(?<!-)\bfont-heading\b/,
    "font-heading — font-sans와 값이 같은 잉여 별칭. @utility display로 이관하거나 삭제",
  ],
];

function checkBannedClasses() {
  for (const file of scope(sources(/\.tsx$/))) {
    const lines = read(file).split("\n");
    for (const [re, msg] of BANNED) {
      lines.forEach((line, i) => {
        if (re.test(line)) fail("A", `${file}:${i + 1} — ${msg}`);
      });
    }
  }
}

// ── 검사 B — 무효 별칭 ──────────────────────────────────────────────
// `@theme inline`의 `--x: var(--y)`에서 --y의 정의처가 없으면 그 별칭은 죽은 것이다.
//
// ⛔ 「자기참조를 실패로」가 아니다 — `--font-sans: var(--font-sans)`도 자기참조인데
// 멀쩡히 돈다. `app/layout.tsx`의 localFont가 `variable`로 정의처를 만들기 때문이다.
// 판정은 **자기참조**가 아니라 **정의처 없음**이다.

const THEME_BLOCK = /@theme\s+inline\s*\{([\s\S]*?)\n\}/;

function declarations(text) {
  const out = new Map();
  for (const m of text.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (!out.has(m[1])) out.set(m[1], m[2].trim());
  }
  return out;
}

function checkDeadAlias() {
  if (TARGET && !TARGET.has("app/globals.css")) return;

  const css = read("app/globals.css");
  const theme = THEME_BLOCK.exec(css);
  if (!theme) {
    fail("B", "app/globals.css — @theme inline 블록을 못 찾았다");
    return;
  }

  // 정의처는 둘뿐이다 ① @theme inline 바깥의 CSS 선언 ② next/font의 variable 옵션
  const defined = new Set();
  for (const [name, value] of declarations(css.replace(THEME_BLOCK, ""))) {
    if (value !== `var(${name})`) defined.add(name);
  }
  for (const m of read("app/layout.tsx").matchAll(
    /variable:\s*"(--[\w-]+)"/g,
  )) {
    defined.add(m[1]);
  }

  const firstLine = css.slice(0, theme.index).split("\n").length;
  theme[1].split("\n").forEach((line, i) => {
    const m = /^\s*(--[\w-]+)\s*:\s*var\((--[\w-]+)\)\s*;/.exec(line);
    if (!m || defined.has(m[2])) return;
    const self = m[1] === m[2] ? " (자기참조)" : "";
    fail(
      "B",
      `app/globals.css:${firstLine + i} — ${m[1]}: var(${m[2]})${self} — ${m[2]}의 정의처가 없다. 별칭이 죽었다`,
    );
  });
}

// OG 색상의 숫자 표기를 정규화한다(0.940과 0.94는 같다).
const norm = (v) => v.replace(/[\d.]+/g, (n) => String(Number(n)));

function oklchToHex(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const channel = (v) => {
    const srgb =
      v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, srgb)) * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${lin.map(channel).join("")}`;
}

// ── 검사 F — globals.css :root ↔ opengraph-image.tsx ────────────────
// Satori가 CSS 변수를 못 읽어 **hex를 손으로 옮겨 적는 유일한 자리**다(`research.md`
// 「예외 3곳」). 손으로 옮기는 값은 썩는다 — 2026-09-12 실측에서 여섯 중 **셋**이 낡은
// 팔레트였다(무채색 전환이 여기까지 안 왔다). 그 파일에 「팔레트를 바꾸면 여기도 고칠
// 것」이라고 **산문으로** 적혀 있었고, 그게 못 막은 자리다.
//
// ⚠️ **문서 복사본을 거치지 않는다** — 정본은 `globals.css`다. 주석의 토큰 이름을 키로
// 삼아 oklch를 환산해 대조하므로, 문서가 줄어도·없어져도 이 검사는 산다.

const OG = "app/opengraph-image.tsx";
const OG_ROW =
  /^\s*\w+:\s*"(#[0-9a-fA-F]{6})",\s*\/\/\s*(--[\w-]+)\s+oklch\(([^)]+)\)/gm;

function checkOgPalette() {
  if (TARGET && !TARGET.has("app/globals.css") && !TARGET.has(OG)) return;

  const live = declarations(read("app/globals.css").replace(THEME_BLOCK, ""));
  const rows = [...read(OG).matchAll(OG_ROW)];

  // ⛔ 0행이면 통과가 아니라 실패다 — 주석 형식이 바뀌면 조용히 아무것도 안 보게 된다(R15).
  if (rows.length === 0) {
    fail("F", `${OG} — COLOR 표를 못 찾았다(주석 형식이 바뀌었나)`);
    return;
  }

  for (const [, hex, token, args] of rows) {
    const spec = live.get(token);
    if (!spec) {
      fail("F", `${OG} ${token} — globals.css :root에 없다`);
      continue;
    }
    const oklch = /oklch\(([^)]+)\)/.exec(spec)?.[1];
    if (!oklch) {
      fail("F", `${token} — globals.css 값이 oklch가 아니다: \`${spec}\``);
      continue;
    }
    if (norm(oklch) !== norm(args)) {
      fail(
        "F",
        `${OG} ${token} — 주석은 \`oklch(${args})\`인데 globals.css는 \`oklch(${oklch})\``,
      );
    }
    const [L, C, H] = oklch.split("/")[0].trim().split(/\s+/).map(Number);
    const want = oklchToHex(L, C, H);
    if (want !== hex.toLowerCase()) {
      fail("F", `${OG} ${token} — \`${hex}\`인데 환산값은 \`${want}\``);
    }
  }
}

// ── 검사 D — 색 리터럴 ──────────────────────────────────────────────
// 토큰 밖의 색. 예외는 `research.md` 「예외 3곳」이 정본이다 — 토큰을 받을 수 없거나
// (캐스케이드 밖) 받으면 안 되는(외부 브랜드 규격) 지점.
//
// ⚠️ **지금 0건이다**(실측 2026-08-26 · `slider.tsx` 토큰 이관으로 마지막 한 건이
// 사라졌다). R15 — 걸릴 데이터가 없으면 검사는 틀려도 초록불이다. 이 검사만은
// **반증 실행**(색 리터럴을 심어 빨간불을 본 뒤 되돌린다)으로 한 번 확인할 것.

const LITERAL_EXCEPTIONS = new Set([
  "components/curator-avatar.tsx", // 시드 해시로 만든 생성된 정체성 색 — 테마 토큰이 아니다
  "app/opengraph-image.tsx", // Satori가 CSS 변수를 해석 못 함 — 팔레트와 손으로 동기
  "components/google-button.tsx", // 구글 브랜딩 가이드가 정확한 값을 못박는다
]);

const PALETTE =
  "white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const PREFIX =
  "text|bg|border|fill|stroke|ring|from|via|to|decoration|outline|accent|caret|divide";

const LITERALS = [
  [
    new RegExp(`\\b(?:${PREFIX})-(?:${PALETTE})\\b`),
    "Tailwind 팔레트 색 — 토큰(bg-card·text-muted-foreground …)을 쓸 것",
  ],
  [/#[0-9a-fA-F]{6}\b/, "하드코딩 hex — :root 토큰으로 옮길 것"],
  [/\b(?:rgba?|hsla?)\(/, "하드코딩 색 함수 — :root 토큰으로 옮길 것"],
];

function checkColorLiterals() {
  for (const file of scope(sources(/\.tsx$/))) {
    if (LITERAL_EXCEPTIONS.has(file)) continue;
    const lines = read(file).split("\n");
    for (const [re, msg] of LITERALS) {
      lines.forEach((line, i) => {
        if (re.test(line)) fail("D", `${file}:${i + 1} — ${msg}`);
      });
    }
  }
}

// ── 검사 E — 포커스 링 트랜지션 ─────────────────────────────────────
// `research.md` 「조작 크기와 모션」 「포커스 링에 트랜지션 금지」. `ring-*`는 `--tw-ring-shadow`를
// 거쳐 **`box-shadow`로 나가고**, 맨 `transition`의 transition-property에 `box-shadow`가
// 들어 있다 — Tailwind 4.3.1을 직접 컴파일해 확인했다(2026-09-11).
// `--default-transition-duration`을 안 덮었으므로 겹치면 링이 150ms에 걸쳐 번진다.
//
// ⚠️ **「`transition`과 `ring-` 공존」으로 잡으면 안 된다.** `transition-colors`·
// `transition-opacity`에는 `box-shadow`가 없어 오탐 3건이 뜬다(`input.tsx`·`textarea.tsx`·
// `google-button.tsx`, 실측 2026-09-11). 판정은 공존이 아니라 **전이 속성에 box-shadow가
// 들어가는가**다. 이 판정으로 위반 2 · 오탐 0을 확인했다.
//
// ⚠️ 범위는 **링에만** 걸린다(합의 2026-09-11). 같은 자리의 `focus-visible:border-ring`이
// `transition-colors`로 전이되는 건 **허용이고 구멍이 아니다** — 근거는 research.md 「조작 크기와 모션」.
//
// ⚠️ 한 줄 판정이다. 여러 줄로 갈린 className은 못 잡는다 — 실측 2026-09-11 기준 0건이라
// 지금은 충분하고, 생기면 그때 넓힌다(R15 — 걸릴 데이터가 없는 검사를 미리 키우지 않는다).

const FOCUS_RING = /focus-visible:ring-/;
const SHADOW_TRANSITION = [
  // 맨 `transition` — `transition-colors` 같은 파생과 구분하려고 뒤를 경계로 막는다
  /(?:^|[\s"'`])transition(?=[\s"'`]|$)/,
  /\btransition-shadow\b/,
  /\btransition-\[[^\]]*box-shadow[^\]]*\]/,
];

function checkFocusRingTransition() {
  for (const file of scope(sources(/\.tsx$/))) {
    read(file)
      .split("\n")
      .forEach((line, i) => {
        if (!FOCUS_RING.test(line)) return;
        if (!SHADOW_TRANSITION.some((re) => re.test(line))) return;
        fail(
          "E",
          `${file}:${i + 1} — 포커스 링이 전이된다. box-shadow를 전이 속성에서 뺄 것(research.md 「조작 크기와 모션」)`,
        );
      });
  }
}

// ── G. 포커스 링의 모양 ───────────────────────────────────────────────
//
// 선언은 `border-ring` + `ring-3 ring-ring/50`이다(components/ui 기본값).
// 2026-09-14 감사 #1에서 **코드가 세 갈래**였던 걸 하나로 모으고 이 검사를 걸었다.
//
// ⚠️ 판정 기준은 `focus-visible:`이 아니라 **`ring-ring` 토큰을 쓰는가**다.
// `focus-visible:`로 좁히면 `app/page.tsx:75`처럼 **상태로 켜는 링**(`isFocused &&`)을 놓친다.
// 반대로 `ring-` 전부로 넓히면 `dialog`·`sheet`·`dropdown-menu`의 장식 테두리
// (`ring-1 ring-foreground/10`)가 딸려 온다 — 그건 포커스 링이 아니다.
// 링의 정체는 **색 토큰**이 정한다.
//
// ⚠️ 예외는 `google-button` 하나다. 그 버튼은 브랜드 테두리를 인라인 `style`로 칠해서
// `border-ring`이 클래스로는 안 먹는다(인라인이 이긴다). 포커스 신호가 링뿐이라
// 오프셋 없이는 브랜드 테두리에 붙어 뭉갠다 — 근거는 `done.md` 「포커스 링과 reduced-motion」.
//
// ⚠️ E와 같은 한 줄 판정이다. className이 여러 줄로 갈리면 못 잡는다.

const RING_TOKEN = /\bring-ring\b/;
const RING_EXCEPTION = "components/google-button.tsx";

function checkFocusRingShape() {
  let seen = 0;
  for (const file of scope(sources(/\.tsx$/))) {
    if (file === RING_EXCEPTION) continue;
    read(file)
      .split("\n")
      .forEach((line, i) => {
        if (!RING_TOKEN.test(line)) return;
        seen += 1;
        const at = `${file}:${i + 1}`;
        if (!/\bring-ring\/50\b/.test(line))
          fail("G", `${at} — 링 색은 \`ring-ring/50\`이다(50% 알파)`);
        if (!/\bring-3\b/.test(line))
          fail("G", `${at} — 링 두께는 \`ring-3\`이다`);
        if (/\bring-offset-/.test(line))
          fail("G", `${at} — 오프셋은 \`${RING_EXCEPTION}\`만 쓴다`);
      });
  }
  // C1이 CRLF 때문에 대조를 한 번도 못 하고 죽어 있던 전례가 있다(2026-09-12).
  // 대상이 0이면 통과가 아니라 **검사가 죽은 것**이다(R15).
  if (!TARGET && seen === 0)
    fail("G", "포커스 링을 쓰는 줄을 하나도 못 찾았다 — 검사가 죽었다");
}

// ── H. 페이지 제목의 짝 ──────────────────────────────────────────────
//
// `text-2xl`·`font-bold`·`tracking-tight` 셋은 함께 붙어 다닌다(공통 타이포 규약).
// 2026-09-14 재감사에서 `curatorProfile`이 `font-bold` 하나만 달고 있었다.
//
// ⚠️ **`className`이 같은 줄에 있는 `<h1`만 본다.** 홈은 `<h1>`이 워드마크를 감싸기만 해서
// className이 없는데, 이 조건이 **그 예외를 스스로 비껴간다**(홈 워드마크 예외지만
// 스크립트에 따로 적을 필요가 없다). 여러 줄로 갈린 className은 못 잡는다 — E·G와 같은
// 한 줄 판정이고, 그 경우 오탐이 아니라 **누락**으로 떨어진다. 실측 2026-09-14 기준 대상 9줄이
// 전부 한 줄이라 지금은 충분하다(R15).

const H1_LINE = /<h1[\s>]/;
const H1_TRIPLE = [
  ["text-2xl", /\btext-2xl\b/],
  ["font-bold", /\bfont-bold\b/],
  ["tracking-tight", /\btracking-tight\b/],
];

// ⚠️ **예외는 `sr-only` 하나다.** 화면에 그려지지 않는 제목은 타이포 규약의 대상이
// 아니다 — `/clip/[id]`는 피드라 보이는 제목이 슬라이드마다 `h2`이고, 페이지 구조용
// `h1`만 화면 밖에 둔다(2026-11-18). 셋을 붙여 통과시키는 건 검사를 속이는 것이라 택하지 않았다.
// 옛 예외(`shortcut-help-dialog`의 raw `<h1>`)는 2026-09-14에 원인이 닫혀 지웠다 —
// 다이얼로그 제목은 `DialogTitle`이 `<h2>`를 내므로 애초에 이 검사의 대상이 아니다.

function checkPageTitle() {
  let seen = 0;
  for (const file of scope(sources(/\.tsx$/))) {
    read(file)
      .split("\n")
      .forEach((line, i) => {
        if (!H1_LINE.test(line) || !line.includes("className=")) return;
        seen += 1;
        if (/\bsr-only\b/.test(line)) return;
        const missing = H1_TRIPLE.filter(([, re]) => !re.test(line)).map(
          ([name]) => `\`${name}\``,
        );
        if (missing.length > 0)
          fail(
            "H",
            `${file}:${i + 1} — 페이지 제목에 ${missing.join("·")}이 없다. 셋은 함께 붙어 다닌다(공통 타이포 규약)`,
          );
      });
  }
  if (!TARGET && seen === 0)
    fail("H", "className이 붙은 `<h1`을 하나도 못 찾았다 — 검사가 죽었다");
}

// ── 검사 I — skills-lock.json ↔ 실물·.claude/skills/ 링크 ────────────
//
// 2026-09-10에 `.claude/skills/`의 실물이 통째로 사라졌고 **11일 동안 아무도 몰랐다.**
// 벤더 스킬은 gitignore 대상이라 git이 안 지킨다 — lock만 정본이고 실물은 산출물이라
// 조용히 증발한다. 방향층 출처가 없어져도 검사는 계속 통과하므로 여기서 본다.
//
// ⚠️ 대상은 **lock에 등재된 것**뿐이다. `doc-review`는 손으로 쓴 추적 대상이라 git이
// 이미 지킨다 — 여기 넣으면 중복이다.
// `.claude/skills/<name>` 링크도 본다 — Claude Code의 자동 로드는 여기 달려 있다(`.agents/`는
// 발견 경로가 아니다, 2026-09-21 실측). 기본 `skills add`는 Windows **정션**을 만들어(절대경로뿐이라
// 저장소를 옮기면 끊긴다) 실물만 보면 링크가 끊겨도 통과한다. `--copy`면 실물 사본이라 끊길 일이
// 없다(2026-11-12 재설치 상태). 어느 쪽이든 gitignore 대상이다. 로더는 끊긴 링크를 경고 없이 건너뛴다(2026-09-23
// `migrate-radix-to-base`로 관측). `.aider-desk/` 미러는 안 쓰므로 보지 않는다.
// ⚠️ `--post-edit`에서는 안 돈다(위 `.tsx|.css` 필터에서 이미 빠진다). 저장소 상태의
// 불변식이지 이번 편집의 결과가 아니라서, 매 편집에 끼면 방금 만든 위반이 묻힌다.

const LOCK = "skills-lock.json";

function checkSkillFiles() {
  if (TARGET) return;
  // ⚠️ CI에서는 안 돈다 — 실물은 gitignore 대상이라 clone엔 애초에 없다(`.gitignore`
  // 「설치된 스킬」). 「작업본에 살아 있나」는 개발 PC의 불변식인데 이 검사가 build에
  // 걸려 있어 배포가 100% 실패했다(2026-09-21 Vercel 실측 — 등재된 셋 전부 없음으로
  // exit 2). 건너뛴 사실은 로그에 남긴다 — 조용한 통과는 검사가 죽은 것과 같다(R15).
  if (process.env.CI) {
    console.log("검사 I 건너뜀 — CI에는 스킬 실물이 없다(설계상)");
    return;
  }
  let names;
  try {
    names = Object.keys(JSON.parse(read(LOCK))?.skills ?? {});
  } catch (error) {
    fail("I", `${LOCK}을 읽지 못했다 — ${error.message}`);
    return;
  }
  // 0건 통과를 막는다(R15) — lock이 비면 아래 루프는 영원히 침묵한다.
  if (names.length === 0) {
    fail("I", `${LOCK}에 등재된 스킬이 0개다 — 검사가 죽었다`);
    return;
  }
  for (const name of names) {
    const rel = `.agents/skills/${name}/SKILL.md`;
    if (!existsSync(path.join(ROOT, rel))) {
      fail(
        "I",
        `${rel} 가 없다. ${LOCK}은 \`${name}\`이 설치돼 있다고 말한다 — \`npx skills add … --copy\`에 Claude Code를 대상으로 지정해 다시 설치하거나(AGENTS.md) lock에서 지운다`,
      );
      continue; // 실물이 없으면 링크도 끊긴다 — 같은 원인을 두 번 보고하지 않는다
    }
    // existsSync는 링크를 따라간다 — 「없음」과 「타깃 끊김」이 한 판정에 들어온다.
    const link = `.claude/skills/${name}`;
    if (!existsSync(path.join(ROOT, link)))
      fail(
        "I",
        `${link} 가 없거나 타깃이 끊겼다 — 실물은 있어도 Claude Code가 \`${name}\`을 로드하지 않는다. \`experimental_install\`과 대상 미지정 \`add\`는 여기를 안 만든다 — \`npx skills add … --copy\`에 Claude Code를 대상으로 지정해 다시 설치한다(AGENTS.md)`,
      );
  }
}

// ── 훅 배선 ─────────────────────────────────────────────────────────

async function hookInput() {
  if (process.stdin.isTTY) return {};
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/** 편집된 **저장소 상대경로들** — 경위·봉투 문법은 `docs-check.mjs`의 같은 자리.
 *  Claude Code는 `tool_input.file_path` 하나, Codex `apply_patch`는 `tool_input.command`에
 *  패치 봉투를 통째로 준다. 두 스크립트가 각자 갖는 건 `hookInput`과 같은 이유다 —
 *  공유 모듈 없이 단독 실행되는 물건이라 얕은 중복이 배선보다 싸다. */
function editedPaths(hook) {
  const raw = [];
  const single = hook?.tool_input?.file_path;
  if (typeof single === "string" && single) raw.push(single);

  const command = hook?.tool_input?.command;
  if (typeof command === "string") {
    const ENVELOPE = /^\*\*\* (?:Add File|Delete File|Update File|Move to): (.+)$/gm;
    for (const [, p] of command.matchAll(ENVELOPE)) raw.push(p.trim());
  }

  const out = new Set();
  for (const p of raw) {
    const rel = path
      .relative(ROOT, path.resolve(ROOT, p))
      .replaceAll("\\", "/");
    if (rel && !rel.startsWith("..")) out.add(rel);
  }
  return [...out];
}

/** ⚠️ **훅 모드에서만 stdin을 읽는다** — 경위는 `docs-check.mjs`의 같은 자리. */
const input =
  MODE === "--post-edit" || MODE === "--stop" ? await hookInput() : {};

// PostToolUse — 편집한 게 .tsx·.css가 아니면 아무 일도 하지 않는다.
// ⚠️ 그리고 **방금 편집한 것만** 본다(TARGET). 전체를 훑으면 내가 안 건드린 위반이
// 매 편집마다 딸려 나와 정작 방금 만든 위반이 묻힌다.
// ⚠️ 한 `apply_patch`가 파일 **여럿**을 건드리므로 TARGET은 집합이다. 그래도 범위는
// 「이번 편집」이라 위 원칙은 그대로다 — dirty 트리로 넓히는 것과는 다르다.
if (MODE === "--post-edit") {
  const edited = editedPaths(input).filter((rel) => /\.(tsx|css)$/.test(rel));
  if (edited.length === 0) process.exit(0);
  TARGET = new Set(edited);
}

// Stop — 훅이 부른 continue에서 또 걸리면 무한루프다. 턴당 한 번만 건다.
if (MODE === "--stop" && input?.stop_hook_active) process.exit(0);

checkBannedClasses(); // A
checkDeadAlias(); // B
checkColorLiterals(); // D
checkFocusRingTransition(); // E
checkOgPalette(); // F
checkFocusRingShape(); // G
checkPageTitle(); // H
checkSkillFiles(); // I

if (violations.length > 0) {
  console.error(
    `디자인 검사 실패 — ${violations.length}건 (scripts/design-check.mjs)\n`,
  );
  for (const v of violations) console.error(`  ${v}\n`);
  process.exit(2);
}
