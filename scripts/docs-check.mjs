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

// ── 검사 1 — plan.md에 닫힌 절이 없다 ───────────────────────────────
// plan.md는 «활성 작업만» 갖는다(AGENTS.md 문서 규칙). 절의 체크박스가 전부
// 닫혔다는 건 그 작업이 끝났다는 뜻이고, 끝난 작업의 자리는 여기가 아니다.

function checkClosedSections() {
  let heading = null;
  let open = 0;
  let closed = 0;

  const flush = () => {
    if (!heading) return;
    if (closed >= 1 && open === 0) {
      fail(
        "닫힌 절",
        `docs/plan.md 「${heading}」 — 체크박스 ${closed}건이 전부 닫혔다.\n` +
          `      끝난 작업은 plan.md에 남지 않는다: 후속 작업이 밟을 지뢰는 research.md로,\n` +
          `      경위·기각안은 done.md로 옮기고 이 절은 지운다.\n` +
          `      ⚠️ 지우기 전에 코드와 대조할 것 — 「낡았다」는 판정 자체를 검증하지 않으면\n` +
          `      R6가 낡은 게 아니라 맞는 걸 지운다(R10 보강).`,
      );
    }
    if (heading.includes("🏁")) {
      fail(
        "종료 절",
        `docs/plan.md 「${heading}」 — 🏁는 종료 표식이다. plan.md는 활성 작업만 갖는다.`,
      );
    }
  };

  for (const line of contentLines(read("docs/plan.md"))) {
    const h = line.match(/^#{2,}\s+(.*\S)\s*$/);
    if (h) {
      flush();
      heading = h[1];
      open = 0;
      closed = 0;
      continue;
    }
    if (/^\s*-\s*\[[xX]\]/.test(line)) closed += 1;
    else if (/^\s*-\s*\[\s\]/.test(line)) open += 1;
  }
  flush();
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
// 백틱을 빼면 된다 — research.md 「구조 변화」가 그렇게 쓴다.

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

  const schema = read("prisma/schema.prisma");
  for (const m of schema.matchAll(/model\s+(\w+)\s*\{([^}]*)\}/g)) {
    const [, name, body] = m;
    if (stubbed.has(name)) continue;

    const missing = body
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("//") && !l.startsWith("@@"))
      .map((l) => l.split(/\s+/)[0])
      .filter((field) => !new RegExp("\\b" + field + "\\b").test(section));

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
      // `/design.md`는 저장소 루트다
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

function pullNotice(paths) {
  const sessionId = input?.session_id ?? "";
  // 수동 실행(`--all`)엔 세션이 없다. 마커 없이 돌면 매번 뜨므로 아예 안 한다.
  if (!/^[\w-]{1,128}$/.test(sessionId) || paths.length === 0) return;

  const store = seenStore(sessionId);
  const hit = new Map();

  for (const rule of ruleIndex()) {
    if (store.has(rule.id)) continue;
    const where = paths.filter((rel) =>
      rule.surfaces.some((ref) => surfaceMatches(ref, rel)),
    );
    if (where.length > 0) hit.set(rule.id, { ...rule, where });
  }
  if (hit.size === 0) return;

  const clip = (s) => (s.length > 88 ? `${s.slice(0, 87)}…` : s);
  const lines = [...hit.values()].map(
    (r) => `      ${r.id} ${r.area} — ${clip(r.gist)}`,
  );
  const touched = [...new Set([...hit.values()].flatMap((r) => r.where))];

  notices.push(
    `[규칙 pull] ${touched.join(" · ")} 는 아래 항목의 코드 표면이다.\n` +
      `${lines.join("\n")}\n` +
      `      본문은 docs/rules.md의 색인 링크에서 연다. 세션당 한 번만 알린다.\n`,
  );
  store.add([...hit.keys()]);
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
  const edited = input?.tool_input?.file_path ?? "";
  const rel = path
    .relative(ROOT, path.resolve(ROOT, edited))
    .replaceAll("\\", "/");
  if (rel && !rel.startsWith("..")) pullNotice([rel]);
  const isDoc = rel.startsWith("docs/") && rel.endsWith(".md");
  if (!isDoc && !DOC_MIRRORS.includes(rel)) finish();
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

finish();
