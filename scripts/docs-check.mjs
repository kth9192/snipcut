#!/usr/bin/env node
// 문서 위생 검사 — Claude Code 훅이 자동 실행한다(`.claude/settings.json`).
//
// 이 스크립트는 **판정하지 않는다.** 「어느 문서로 옮길지」는 사람·모델의 몫이고,
// 여기서 막는 건 「판정하지 않고 넘어가는 것」뿐이다.
//
// 계약: 위반은 stderr + exit 2. Claude Code는 exit 2일 때만 stderr를 모델
// 컨텍스트로 되돌려준다 — exit 0으로 출력하면 아무도 읽지 않는다(rules.md R12).

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MODE = process.argv[2] ?? "--all";

const violations = [];
const fail = (rule, message) => violations.push(`[${rule}] ${message}`);

// 알림은 위반이 아니다 — 계약이 흐려지지 않게 배열도 출력 머리말도 따로 둔다(검사 7).
const notices = [];

const read = (rel) => readFileSync(path.join(ROOT, rel), "utf8");

/** 코드펜스 안은 검사 대상이 아니다 — ```prisma 블록의 `#`·`-`가 오탐을 만든다. */
function* contentLines(text) {
  let inFence = false;
  for (const line of text.split("\n")) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence) yield line;
  }
}

// ── 검사 1 — plan.md 제목에 종료 표식이 없다 ──────────────────────────
// plan.md는 «활성 작업만» 갖는다(AGENTS.md 문서 규칙). 🏁는 종료를 **명시한**
// 표기라 해석이 필요 없다 — 제목에 남아 있으면 그 절의 자리가 여기가 아니다.
//
// ⚠️ **「체크박스가 전부 [x]면 절이 끝났다」는 추론은 걷었다**(2026-09-16).
// 둘이 겹쳤다 — ① plan.md가 체크박스 표기를 더는 쓰지 않아 대조 대상이 0이었고
// ② 대상이 있었어도 추론이 틀렸다. 체크박스 **밖에** 보류·미합의가 남는 절이
// 있어서 「전부 닫힘」이 「절이 끝났다」를 뜻하지 않는다. 표기 규칙이 아니라
// 내용 판정이라 기계화하면 오탐으로 죽는다(R16).
//
// ⚠️ **여기에 「대상 0건이면 실패」 가드를 달지 않는다.** 체크박스를 안 쓰는
// plan.md는 **정상**이다. 0건 가드는 *반드시 있어야 할 입력을 파서가 놓쳤을 때*
// 쓰는 것이고(design-check H의 `<h1` 0개처럼), 금지 패턴이 없는 정상 상태와는
// 다르다. 검사마다 따로 판단한다.
//
// ⚠️ **`✅` 개수로 「닫힌 서사가 쌓였다」를 알리는 안은 기각했다.** 완료를 세 번
// 적었다는 게 불필요한 서사라는 근거가 없고, `✅` 없이 긴 경위를 적을 수도 있다.
// 문서의 의미 대신 이모지 개수를 관리하게 된다. 완료 경위의 과도한 누적은
// 문서 리뷰에서 판단한다.

function checkClosedSections() {
  for (const line of contentLines(read("docs/plan.md"))) {
    const heading = line.match(/^#{2,}\s+(.*\S)\s*$/)?.[1];
    if (!heading?.includes("🏁")) continue;
    fail(
      "종료 절",
      `docs/plan.md 「${heading}」 — 🏁는 종료 표식이다. plan.md는 활성 작업만 갖는다.\n` +
        `      후속 작업이 밟을 지뢰는 research.md로, 경위·기각안은 done.md로 옮기고 이 절은 지운다.\n` +
        `      ⚠️ 지우기 전에 코드와 대조할 것 — 「낡았다」는 판정 자체를 검증하지 않으면\n` +
        `      R6가 낡은 게 아니라 맞는 걸 지운다(R10 보강).`,
    );
  }
}

// ── 검사 2 — 「현재」를 서술하는 문서가 가리키는 파일이 실재한다 ────────
// ⚠️ 대상은 **현재를 서술하는 문서 셋**이다. done.md·rules.md는 **과거를 서술하는
// 게 정상**이라(Header.tsx → gnb.tsx 승격, R9 발생 상황의 삭제된 nicknameForm.tsx)
// 같은 검사를 걸면 22건이 즉시 뜨고, 그러면 경고를 무시하는 법을 배운다.
//
// 실측(2026-08-14): 전 문서 12건 → plan.md 한정 0건.
// 실측(2026-09-01): plan 0 · research 3 · product 0 · rules 1 · done 21.
//   research의 3건은 성격이 셋 다 달랐다 — ① better-auth 내부 경로(검사기 구멍 →
//   SKIP_REFS로) ② 개명 서술의 옛 이름 ③ 접두어 생략. ②③은 문서를 고치고 넓혔다.
//
// **백틱은 「지금 저장소에 있다」는 주장이다.** 개명을 서술하며 옛 경로를 적을 땐
// 백틱을 빼면 된다 — 그러면 존재 주장이 아니라 이름 언급이 된다.

/** 현재를 서술하므로 낡으면 **잘못된 확신**이 되는 문서 (AGENTS.md 문서 표) */
const PRESENT_TENSE_DOCS = [
  "docs/plan.md",
  "docs/research.md",
  "docs/product.md",
];

const CHECKED_EXT = /\.(ts|tsx|mjs|css|prisma)$/;
/** 저장소에 없는 게 정상인 참조 — 라이브러리 내부 경로 */
const SKIP_REFS = [
  "node_modules",
  "anonymous/index.mjs",
  "create-context.mjs",
  "oauth2/",
  "@better-auth",
  "api/routes/session.mjs", // better-auth 내부. 세션 갱신 판정식의 출처로 인용된다
];
/** 문서가 접두어를 생략하고 쓰는 경우가 있다(`ui/button.tsx`) */
const PREFIXES = ["", "components/", "features/", "app/", "lib/"];

function checkFileRefs() {
  for (const doc of PRESENT_TENSE_DOCS) {
    for (const [, span] of read(doc).matchAll(/`([^`\n]+)`/g)) {
      // `anonymous/index.mjs:153-155` → 줄 번호를 떼고 경로만 본다
      const ref = span.trim().replace(/:\d+(?:[-–]\d+)?$/, "");
      if (!ref.includes("/") || !CHECKED_EXT.test(ref)) continue;
      if (ref.startsWith("@") || ref.includes("*") || ref.includes(" "))
        continue;
      if (SKIP_REFS.some((skip) => ref.includes(skip))) continue;

      if (
        !PREFIXES.some((prefix) => existsSync(path.join(ROOT, prefix + ref)))
      ) {
        fail(
          "죽은 참조",
          `${doc} → \`${ref}\` 가 저장소에 없다. 옮겼으면 경로를, 지웠으면 문장을 고칠 것(R6).\n` +
            `      개명을 서술하는 중이라 옛 이름이 맞다면 **백틱을 뺀다** — 백틱은 「지금 있다」는 주장이다.`,
        );
      }
    }
  }
}

// ── 검사 4 — prisma/schema.prisma ↔ research.md 「DB 스키마」 ───────────
// research.md는 「현재 진실」이고 스키마는 그 진실의 원본이다. 2026-08-31에 넣은
// `Video.duration`·`updatedAt`이 **9월 1일까지 문서에 없었다** — 아무도 안 보고
// 있었고, 다른 작업을 하다 우연히 발견했다. 이 검사가 그 자리다.
//
// ⚠️ **모델 단위가 아니라 절 단위로 본다.** 문서의 스키마 블록은 Prisma가 아니라
// 산문이다 — `Session`은 콤마 나열, `Account`는 `{ ... }` 한 줄이다. 파싱하려 들면
// 문서 형식이 조금 바뀔 때마다 깨지므로 **「이 필드명이 절 안에 단어로 나오나」**만
// 묻는다. 필드가 엉뚱한 모델 밑에 적혀도 통과하지만, 잡으려는 건 「통째로 없다」다.
//
// ⚠️ **반대 방향(문서에 있는데 스키마에 없다)은 안 본다.** 개명·삭제를 잡으려면
// 문서를 파싱해야 하는데 위 이유로 취약하다. 못 잡는 걸 적어두는 게 낫다.
//
// ⚠️ **절의 산문도 언급으로 친다**(2026-09-01 시험에서 드러남). 코드 블록에서
// `duration` 줄을 지워도 같은 절의 「원본 길이 제약」 문단이 그 단어를 갖고 있어
// 통과했다. 좁히지 않는다 — 잡으려는 건 「블록에 없다」가 아니라 **「절 어디에도
// 없다」**이고, 산문으로 설명돼 있으면 읽는 사람은 찾는다.
//
// 실측(2026-09-01): 대상 5모델 누락 0건. 발화 시험: 스키마에 필드를 넣고 문서를
// 안 고치면 뜬다(`Video.thumbnailKey`로 확인).

const SCHEMA_SECTION = "## DB 스키마";

// ── 검사 4의 두 번째 축 — nullable ────────────────────────────────────
// **필드명만 보면 nullable 변경이 통째로 샌다.** `duration`을 NOT NULL로 바꾼 2026-09-10
// 뒤 문서 코드펜스가 `Int?`로 **12일** 남았는데, `duration`이라는 단어가 절에 있으니
// 필드명 축은 통과했다(2026-09-22 전체 대조에서 우연히 발견). 그 구멍이 여기다.
//
// ⚠️ **모델 블록이 있는 모델만 본다.** 필드명 축은 「절 어디에든 있나」라 느슨해도 되지만
// nullable은 **더 센 주장**이라 같은 느슨함을 쓰면 못 쓴다 — 절 전체로 보면 `user`가
// Like(`User?`)와 Video(`User`)에 같이 있어 한쪽이 다른 쪽을 거짓 양성으로 만든다.
// 문서가 블록 형식을 버리면 이 축은 조용히 꺼진다. 필드명 축은 그대로 남는다.
//
// ⚠️ **블록에 안 적힌 필드는 건너뛴다.** 「블록에 없다」는 필드명 축이 절 전체로 보는
// 문제라 여기서 또 말하지 않는다. 두 축이 같은 걸 두 번 외치면 어느 쪽도 안 읽힌다.
//
// 문서의 두 표기를 모두 받는다 — 산문형 `email?`·`ipAddress?`, prisma형 `String?`·`User?`.
function checkNullable(name, fields, docBody) {
  if (!docBody) return;

  for (const { field, nullable } of fields) {
    const here = new RegExp("\\b" + field + "\\b");
    if (!here.test(docBody)) continue;

    const marked = new RegExp("\\b" + field + "\\b(\\s*\\?|\\s+\\w+\\?)").test(docBody);
    if (marked === nullable) continue;

    fail(
      "스키마 거울",
      nullable
        ? `prisma/schema.prisma 의 \`${name}.${field}\` 는 nullable인데 docs/research.md 「${SCHEMA_SECTION}」는 필수로 적고 있다.\n` +
            `      문서에 \`${field}?\`(산문형) 또는 \`${field} <타입>?\`(prisma형)로 표시한다.`
        : `docs/research.md 「${SCHEMA_SECTION}」가 \`${name}.${field}\` 를 nullable로 적었는데 스키마는 NOT NULL이다.\n` +
            `      문서에서 \`?\`를 뗀다. 컬럼을 NOT NULL로 바꾼 마이그레이션 뒤에 이 자리가 12일 남았던 적이 있다.`,
    );
  }
}

function checkSchemaMirror() {
  const doc = read("docs/research.md");
  const start = doc.indexOf(SCHEMA_SECTION);
  if (start < 0) {
    fail(
      "스키마 거울",
      `docs/research.md 에 「${SCHEMA_SECTION}」 절이 없다. 절 이름을 바꿨으면 이 검사의 상수도 같이 옮길 것.`,
    );
    return;
  }
  const end = doc.indexOf("\n## ", start + SCHEMA_SECTION.length);
  const section = doc.slice(start, end < 0 ? doc.length : end);

  // 문서가 `model X { ... }`로 **생략을 선언한** 모델은 대상이 아니다 —
  // 「여긴 안 적는다」고 이미 말한 것이라 침묵이 아니라 결정이다.
  const stubbed = new Set();
  for (const m of section.matchAll(/model\s+(\w+)\s*\{\s*\.\.\.\s*\}/g)) {
    stubbed.add(m[1]);
  }

  // nullable 축이 보는 자리. 필드명 축과 달리 **모델 블록 안에서만** 본다 — 절 전체로
  // 넓히면 `userId`가 Like(nullable)와 Bookmark(NOT NULL)에 같이 있어 서로를 오염시킨다.
  const docModels = new Map(
    [...section.matchAll(/model\s+(\w+)\s*\{([^}]*)\}/g)].map((m) => [m[1], m[2]]),
  );

  const schema = read("prisma/schema.prisma");
  for (const m of schema.matchAll(/model\s+(\w+)\s*\{([^}]*)\}/g)) {
    const [, name, body] = m;
    if (stubbed.has(name)) continue;

    const fields = body
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("//") && !l.startsWith("@@"))
      .map((l) => l.split(/\s+/))
      .filter(([, type]) => type)
      .map(([field, type]) => ({ field, nullable: type.endsWith("?") }));

    const missing = fields
      .map(({ field }) => field)
      .filter((field) => !new RegExp("\\b" + field + "\\b").test(section));

    checkNullable(name, fields, docModels.get(name));

    if (missing.length > 0) {
      fail(
        "스키마 거울",
        `prisma/schema.prisma 의 \`${name}\` 필드가 docs/research.md 「${SCHEMA_SECTION}」에 없다: ${missing.join(" · ")}\n` +
          `      research.md는 「현재 진실」이라 스키마를 고쳤으면 같은 호흡에 여기도 고친다.\n` +
          `      적지 않기로 했다면 \`model ${name} { ... }\`로 **생략을 선언**하면 대상에서 빠진다.`,
      );
    }
  }
}

// ── 검사 3 — rules.md 색인표의 「코드 표면」이 실재한다 ────────────────
// 검사 2가 plan.md 한정인 근거(done·rules는 **과거를 서술하는 게 정상**)는 여기 안
// 걸린다. 이 열은 과거 서술이 아니라 **현재 포인터**다 — 파일이 옮겨지면 그 칸은 그냥
// 틀린 값이 된다. 그런데 문서는 그대로라 PostToolUse는 안 돌고, 잡히는 자리는 Stop뿐이다.
// 대상은 색인표의 3번째 열뿐이다. 규칙 본문까지 넓히면 검사 2가 피한 그 함정에 걸린다.

/** 글롭은 첫 `*` 앞 리터럴 접두사로 판정한다 — `fs.globSync`는 experimental이라
 *  훅이 매 턴 ExperimentalWarning을 뱉고, 그러면 출력을 무시하는 법을 배운다(R12).
 *  이 열이 막으려는 실패는 「경로가 옮겨졌다」지 「매칭이 0개다」가 아니다. */
function surfaceExists(ref) {
  const parts = ref.split("/");
  const star = parts.findIndex((p) => p.includes("*"));
  if (star === -1) return existsSync(path.join(ROOT, ref));

  const base = parts.slice(0, star).join("/");
  if (!existsSync(path.join(ROOT, base))) return false;

  // `features/*/hooks/*` — 한 단계 `*` 아래에 리터럴이 더 있으면 거기까지 본다
  const rest = parts.slice(star + 1).filter((p) => !p.includes("*"));
  if (parts[star] !== "*" || rest.length === 0) return true;
  return readdirSync(path.join(ROOT, base), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .some((entry) => existsSync(path.join(ROOT, base, entry.name, ...rest)));
}

/** 색인표 한 행 = { id, area, surfaces[], gist }. 검사 3과 검사 7이 공유한다.
 *  「린트」·「—」처럼 백틱이 없는 칸은 경로가 아니므로 surfaces가 빈 배열이 된다. */
function ruleIndex() {
  const rows = [];
  for (const line of contentLines(read("docs/rules.md"))) {
    const cell = line.split("|").map((c) => c.trim());
    const id = cell[1]?.match(/\bR\d+\b/)?.[0];
    if (!id) continue;
    rows.push({
      id,
      area: cell[2],
      // 선행 슬래시가 있는 코드 표면도 저장소 기준 상대 경로로 정규화한다.
      surfaces: [...cell[3].matchAll(/`([^`\n]+)`/g)].map(([, s]) =>
        s.trim().replace(/^\//, ""),
      ),
      gist: cell[4] ?? "",
    });
  }
  return rows;
}

function checkRuleSurfaces() {
  for (const { id, surfaces } of ruleIndex()) {
    for (const ref of surfaces) {
      if (surfaceExists(ref)) continue;
      fail(
        "죽은 표면",
        `docs/rules.md ${id} 「코드 표면」 → \`${ref}\` 가 저장소에 없다.\n` +
          `      옮겼으면 칸의 경로를, 표면이 사라졌으면 칸을 —로 고칠 것(R6).`,
      );
    }
  }
}

// ── 검사 7 — 편집한 경로가 어떤 규칙의 코드 표면인지 알린다 ────────────
// rules.md 머리말이 「코드 표면 열은 pull 트리거다」라고 선언하지만, 2026-08-31까지
// 실제로 당기는 것이 없었다 — 검사 3은 표면이 **실재하나**만 보고 편집 시점엔 아무
// 일도 안 했다. 여기서 「지금이 그 항목을 볼 시점인가」를 강제한다(R16의 형태).
//
// ⚠️ 판정하지 않는다. 「이 코드가 R13을 어겼나」가 아니라 「R13의 표면을 건드렸나」다.
// 표면 목록은 rules.md가 스스로 선언하므로 이 검사는 대조만 한다.
//
// ⚠️ 사각지대: PostToolUse는 **에이전트의 Edit/Write만** 본다. 페어 모드에서 구현
// 코드는 사용자가 치므로 그쪽이 다수다 — 그래서 `--stop`에서 working tree를 한 번 더
// 훑는다. Bash로 고친 파일도 PostToolUse엔 안 잡히고 여기서 잡힌다.

/** 표면 글롭 ↔ 경로 매칭. `surfaceExists`와 **다른 물음**이다 — 그건 「접두사가
 *  실재하나」, 이건 「이 경로가 이 글롭에 드나」. `fs.globSync`는 experimental이라
 *  ExperimentalWarning을 뱉고, 그러면 출력을 무시하는 법을 배운다(R12). */
function surfaceMatches(ref, rel) {
  const source = ref
    .replace(/[.+^${}()[\]\\?]/g, "\\$&")
    .replaceAll("**/", "\u0000")
    .replaceAll("**", "\u0001")
    .replaceAll("*", "[^/]*")
    .replaceAll("\u0000", "(?:.*/)?")
    .replaceAll("\u0001", ".*");
  return new RegExp(`^${source}$`).test(rel);
}

/** 이미 알린 규칙은 세션이 끝날 때까지 다시 안 낸다. 매 편집마다 뜨면
 *  사흘 만에 출력을 무시하는 법을 배운다(R12). */
function seenStore(sessionId) {
  const dir = path.join(os.tmpdir(), "snipcut-rule-pull");
  const file = path.join(dir, `${sessionId}.json`);
  let seen = [];
  try {
    seen = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    seen = [];
  }
  return {
    has: (id) => seen.includes(id),
    add: (ids) => {
      try {
        mkdirSync(dir, { recursive: true });
        writeFileSync(file, JSON.stringify([...new Set([...seen, ...ids])]));
      } catch {
        // 마커를 못 써도 알림 자체는 이미 나갔다. 다음에 한 번 더 뜰 뿐이다.
      }
    },
  };
}

/** research.md 「정본」 줄 = 그 절의 코드 표면이다. **rules.md 색인 3열과 같은 모양**이라
 *  같은 pull에 태운다(2026-09-16 실측: 9개 절 중 2개가 갖고 있고, 지목한 8개 파일은
 *  전부 실재한다 — 죽음 0. 존재 여부는 검사 2가 이미 본다).
 *
 *  ⚠️ **나머지 일곱 절엔 일부러 안 붙였다.** 「스타일 시스템」의 표면은 사실상 `.tsx`
 *  전부라 모든 편집에서 울린다. **알림 예산은 R항목 28개와 공유하는 자원**이고, 흔해지면
 *  rules 쪽 알림까지 같이 죽는다(R12). 표면이 좁은 절에만 태운다 — 절을 늘릴 땐
 *  「이 표면이 몇 개 파일인가」를 먼저 센다. */
function researchIndex() {
  const rows = [];
  let section = null;
  for (const line of contentLines(read("docs/research.md"))) {
    const h = line.match(/^##\s+(.*\S)\s*$/);
    if (h) {
      section = h[1];
      continue;
    }
    if (!section || !/\*\*정본\*\*/.test(line)) continue;
    const surfaces = [...line.matchAll(/`([^`\n]+)`/g)]
      .map(([, s]) => s.trim())
      .filter((s) => s.includes("/"));
    if (surfaces.length) rows.push({ id: `research:${section}`, section, surfaces });
  }
  return rows;
}

function pullNotice(paths) {
  const sessionId = input?.session_id ?? "";
  // 수동 실행(`--all`)엔 세션이 없다. 마커 없이 돌면 매번 뜨므로 아예 안 한다.
  if (!/^[\w-]{1,128}$/.test(sessionId) || paths.length === 0) return;

  const store = seenStore(sessionId);
  const clip = (s) => (s.length > 88 ? `${s.slice(0, 87)}…` : s);

  /** 두 출처를 같은 dedup 통에 넣되 **출력은 가른다** — 「규칙을 어겼나」와
   *  「제약을 아나」는 다른 물음이고, 한 줄로 합치면 계약이 흐려진다. */
  const collect = (rows) => {
    const hit = new Map();
    for (const row of rows) {
      if (store.has(row.id)) continue;
      const where = paths.filter((rel) =>
        row.surfaces.some((ref) => surfaceMatches(ref, rel)),
      );
      if (where.length > 0) hit.set(row.id, { ...row, where });
    }
    return hit;
  };

  const rules = collect(ruleIndex());
  if (rules.size > 0) {
    const lines = [...rules.values()].map(
      (r) => `      ${r.id} ${r.area} — ${clip(r.gist)}`,
    );
    const touched = [...new Set([...rules.values()].flatMap((r) => r.where))];
    notices.push(
      `[규칙 pull] ${touched.join(" · ")} 는 아래 항목의 코드 표면이다.\n` +
        `${lines.join("\n")}\n` +
        `      본문은 docs/rules.md의 색인 링크에서 연다. 세션당 한 번만 알린다.\n`,
    );
  }

  const research = collect(researchIndex());
  if (research.size > 0) {
    const lines = [...research.values()].map((r) => `      「${r.section}」`);
    const touched = [...new Set([...research.values()].flatMap((r) => r.where))];
    notices.push(
      `[제약 pull] ${touched.join(" · ")} 는 아래 절이 정본으로 선언한 파일이다.\n` +
        `${lines.join("\n")}\n` +
        `      바꾸기 전에 그 절의 제약을 확인한다(docs/research.md). 세션당 한 번만 알린다.\n`,
    );
  }

  store.add([...rules.keys(), ...research.keys()]);
}

/** `--stop`에서 볼 대상 — 커밋되지 않은 경로. 사용자가 친 코드가 여기 잡힌다. */
function dirtyPaths() {
  try {
    const out = execFileSync("git", ["status", "--porcelain"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    return out
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const p = line.slice(3);
        const arrow = p.lastIndexOf(" -> "); // 개명은 도착지를 본다
        return (arrow === -1 ? p : p.slice(arrow + 4)).replace(/^"|"$/g, "");
      });
  } catch {
    return []; // git이 없거나 저장소가 아니면 이 검사는 그냥 쉰다
  }
}

// ── 검사 8 — 제품 코드가 `plan.md`를 가리키지 않는다 ──────────────────
// **plan.md는 todo다. todo는 지워지는 게 성공 조건이다.** 그래서 코드가 거기를
// 가리키면 둘 중 하나로 끝난다 — 항목이 닫히면 이사하며 사라지고, 안 닫혔으면
// 아직 아무것도 안 가리킨다. **어느 쪽이든 코드가 기댈 게 없다.** 예외는 없다.
//
// 이사할 때 따라가는 건 문서 안의 상호참조뿐이고 **코드 주석은 시야 밖이다** —
// plan.md를 여는 사람에게 「이걸 가리키는 코드가 있나」를 묻는 경로가 없다.
//
// 실측(2026-09-16) — 제품 코드의 문서 참조를 대상별로 갈랐다:
//   done.md 6건·죽음 0 · product.md 3·0 · rules.md 18·1 · research.md 22·2 ·
//   **plan.md 12건 중 11건이 죽었다.** 그 11건 중 **9건은 내용이 살아 있고
//   `done/*.md`에 있다** — 사라진 게 아니라 이사했고 주석만 남은 것이다.
//   도착지(done.md)는 죽음 0이고 출발지(plan.md)만 썩는다.
//
// ⚠️ **좀비가 죽은 참조보다 비싸다.** `globals.css`의 「항목 1」은 색인이
// 재정렬되며 **엉뚱한 작업으로 조용히 해소된다.** plan.md 자신이 「항목 참조에는
// 이름만 쓴다」로 막는 규칙인데, 그게 문서에만 걸리고 코드엔 안 걸렸다.
//
// 가리킬 것이 있으면 `done.md`(경위)·`research.md`(제약)·`rules.md`(교훈)로 보낸다.
// 셋 다 실측에서 썩지 않았다 — **지워지도록 설계된 문서가 아니기 때문**이다.
// 아직 안 닫힌 작업이면 가리킬 곳이 없는 게 맞다. 그때는 **이유를 인라인으로
// 적는다** — 「왜 이 자리가 비었나」는 항목이 닫혀도 안 낡고, 닫히는 순간
// 그 주석도 코드와 함께 지워진다.
//
// ⚠️ 대상은 **제품 코드**뿐이다. `scripts/*-check.mjs`는 plan.md를 다루는 게
// 본업이라 제외한다. 해소 여부는 보지 않는다 — 「plan.md를 가리켰나」만 본다.
// 해소를 파싱하면 좀비(이름은 맞고 내용은 없는 것)를 통과시킨다.

const CODE_DIRS = ["app", "components", "features", "hooks", "lib", "stores"];
const CODE_EXT = /\.(ts|tsx|css)$/;

function codeFiles() {
  const out = [];
  const walk = (rel) => {
    for (const name of readdirSync(path.join(ROOT, rel), {
      withFileTypes: true,
    })) {
      const child = `${rel}/${name.name}`;
      if (name.isDirectory()) walk(child);
      else if (CODE_EXT.test(name.name)) out.push(child);
    }
  };
  for (const dir of CODE_DIRS) if (existsSync(path.join(ROOT, dir))) walk(dir);
  return out;
}

function checkPlanPointers(files) {
  for (const rel of files) {
    if (!CODE_EXT.test(rel)) continue;
    read(rel)
      .split("\n")
      .forEach((line, i) => {
        if (!line.includes("plan.md")) return;
        fail(
          "plan 포인터",
          `${rel}:${i + 1} — 코드 주석이 plan.md를 가리킨다.\n` +
            `      plan.md의 항목은 닫히면 done.md로 이사하고 주석은 따라가지 않는다(실측 11/12 사망).\n` +
            `      경위는 \`done.md\`, 제약은 \`research.md\`, 교훈은 \`rules.md\`로 겨눈다.\n` +
            `      아직 안 닫혀 갈 곳이 없으면 **포인터 대신 이유를 인라인으로** 적는다.`,
        );
      });
  }
}

// ── 훅 진입 ────────────────────────────────────────────────────────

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

/** 편집된 **저장소 상대경로들**. 하네스마다 입력 모양이 달라 여기서 흡수한다.
 *
 *  - Claude Code — `tool_input.file_path` 하나.
 *  - Codex `apply_patch` — **`file_path`가 없고** `tool_input.command`에 패치 봉투가
 *    통째로 온다(2026-09-16 규격 확인). 훅 자체는 불린다 — `matcher`는 `tool_name`에
 *    걸리고 `Edit|Write`가 `apply_patch`의 별칭이다. 그래서 **조용히 건너뛰고 있었다.**
 *
 *  봉투 문법은 openai/codex `apply_patch_tool_instructions.md`가 정본이다:
 *  `*** Add File: `·`*** Delete File: `·`*** Update File: ` 뒤에 경로가 오고,
 *  개명은 `*** Move to: `로 도착지를 적는다. **경로는 항상 상대경로다.**
 *  개명에서 출발지·도착지를 둘 다 담는다 — 소비처가 문자열 대조뿐이라 해가 없고,
 *  출발지를 버리면 「그 파일이 규칙 표면이었다」는 알림(검사 7)이 사라진다. */
// 두 번째 반환값은 **봉투에서 경로를 뽑기는 했나**다 — 뽑았는데 전부 ROOT 밖인 것과
// 아예 못 뽑은 것을 호출부가 구분해야 한다(2026-09-22: 저장소 밖 메모리 파일을 고쳤을 뿐인데
// 「봉투 모양이 바뀌었다」 경보가 울렸다. 늑대소년이 되면 진짜 고장 때 안 믿는다).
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
  return { paths: [...out], parsed: raw.length > 0 };
}

/** ⚠️ **훅 모드에서만 stdin을 읽는다**(2026-09-08). 예전엔 모드와 무관하게 읽었는데,
 *  `input`을 쓰는 건 `--post-edit`·`--stop` 둘뿐이다. 손으로 돌릴 때 stdin이 **안 닫히는
 *  파이프**면 `for await`가 영영 안 끝난다 — 셸 명령에 힙독이 있으면 harness가 스크립트를
 *  stdin으로 넘기고, 그 파이프를 자식이 물려받는다. 검사 자체는 0.1초인데 **「검사가
 *  느려졌다」로 보였다.** */
const input =
  MODE === "--post-edit" || MODE === "--stop" ? await hookInput() : {};

/** 위반과 알림을 갈라서 낸다 — 둘 다 exit 2로 나가지만(그것만이 모델 컨텍스트로
 *  되돌아오는 통로다) **알림에 「실패」라고 적지 않는다.** 계약이 흐려지면 다음 사람이
 *  둘을 같은 것으로 읽는다. */
function finish() {
  if (violations.length > 0) {
    console.error(
      `문서 위생 검사 실패 — ${violations.length}건 (AGENTS.md 「문서 규칙」)\n`,
    );
    for (const v of violations) console.error(`  ${v}\n`);
  }
  for (const n of notices) console.error(`${n}\n`);
  process.exit(violations.length + notices.length > 0 ? 2 : 0);
}

/** 문서가 아닌데 문서 검사를 깨울 수 있는 파일 — **문서를 고쳐야 할 시점이
 *  코드를 고친 시점이기 때문**이다. 검사 4가 여기 걸린다. */
const DOC_MIRRORS = ["prisma/schema.prisma"];

// PostToolUse — 편집한 게 docs/*.md도 거울 파일도 아니면 문서 검사는 건너뛴다(거의
// 항상 여기서 끝난다). 다만 검사 7은 **코드 파일일 때가 본무대**라 조기 반환 앞에 둔다.
if (MODE === "--post-edit") {
  const { paths: edited, parsed } = editedPaths(input);

  // ⚠️ 입력이 **왔는데** 경로를 못 뽑은 것과, 입력이 **아예 없는** 것은 다르다.
  // 앞은 파서가 놓친 것(하네스가 봉투 모양을 바꾸면 여기가 먼저 조용해진다)이고,
  // 뒤는 손으로 돌린 정상 상태다. 앞만 알린다 — 조용히 건너뛰면 훅이 꺼진 걸 모른다.
  if (edited.length === 0) {
    // 경로를 뽑았는데 전부 ROOT 밖이면 이 저장소의 편집이 아니다 — 알릴 게 없다.
    if (Object.keys(input).length > 0 && !parsed) {
      notices.push(
        `[훅 입력] 편집 후 모드가 입력에서 경로를 못 찾았다 — 이 편집은 검사를 건너뛴다.\n` +
          `      tool_name: ${input.tool_name ?? "(없음)"} · tool_input의 키: ` +
          `${Object.keys(input.tool_input ?? {}).join(" · ") || "(없음)"}\n` +
          `      봉투 모양이 바뀌었으면 editedPaths를 고친다. 그전까지는 직접 실행 결과만 신뢰할 것.\n`,
      );
    }
    finish();
  }

  pullNotice(edited);
  // 검사 8은 **코드 파일일 때가 본무대**라 문서 조기 반환 앞에 둔다(검사 7과 같은 이유).
  checkPlanPointers(edited);
  const touchesDocs = edited.some(
    (rel) =>
      (rel.startsWith("docs/") && rel.endsWith(".md")) ||
      DOC_MIRRORS.includes(rel),
  );
  if (!touchesDocs) finish();
}

// Stop — 훅이 부른 continue에서 또 걸리면 무한루프다. 턴당 한 번만 건다.
if (MODE === "--stop") {
  if (input?.stop_hook_active) process.exit(0);
  pullNotice(dirtyPaths());
}

checkClosedSections();
checkFileRefs();
checkRuleSurfaces();
checkSchemaMirror();
// `--post-edit`는 편집한 파일만 위에서 이미 봤다. 여기서 또 돌면 전수 스캔이 된다.
if (MODE !== "--post-edit") checkPlanPointers(codeFiles());

finish();
