#!/usr/bin/env node
// 문서 위생 검사 — Claude Code 훅이 자동 실행한다(`.claude/settings.json`).
//
// 이 스크립트는 **판정하지 않는다.** 「어느 문서로 옮길지」는 사람·모델의 몫이고,
// 여기서 막는 건 「판정하지 않고 넘어가는 것」뿐이다.
//
// 계약: 위반은 stderr + exit 2. Claude Code는 exit 2일 때만 stderr를 모델
// 컨텍스트로 되돌려준다 — exit 0으로 출력하면 아무도 읽지 않는다(rules.md R12).

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MODE = process.argv[2] ?? "--all";

const violations = [];
const fail = (rule, message) => violations.push(`[${rule}] ${message}`);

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
// plan.md는 «활성 작업만» 갖는다(AGENT.md 문서 규칙). 절의 체크박스가 전부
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

// ── 검사 2 — plan.md가 가리키는 파일이 실재한다 ──────────────────────
// ⚠️ 대상은 plan.md뿐이다. done.md·rules.md는 **과거를 서술하는 게 정상**이라
// (`Header.tsx` → `gnb.tsx` 승격, R9 발생 상황의 삭제된 `nicknameForm.tsx`)
// 같은 검사를 걸면 11건이 즉시 뜨고, 그러면 경고를 무시하는 법을 배운다.
// 실측(2026-08-14): 전 문서 대상 12건 → plan.md 한정 0건.

const CHECKED_EXT = /\.(ts|tsx|mjs|css|prisma)$/;
/** 저장소에 없는 게 정상인 참조 — 라이브러리 내부 경로 */
const SKIP_REFS = [
  "node_modules",
  "anonymous/index.mjs",
  "create-context.mjs",
  "oauth2/",
  "@better-auth",
];
/** 문서가 접두어를 생략하고 쓰는 경우가 있다(`ui/button.tsx`) */
const PREFIXES = ["", "components/", "features/", "app/", "lib/"];

function checkFileRefs() {
  for (const [, span] of read("docs/plan.md").matchAll(/`([^`\n]+)`/g)) {
    // `anonymous/index.mjs:153-155` → 줄 번호를 떼고 경로만 본다
    const ref = span.trim().replace(/:\d+(?:[-–]\d+)?$/, "");
    if (!ref.includes("/") || !CHECKED_EXT.test(ref)) continue;
    if (ref.startsWith("@") || ref.includes("*") || ref.includes(" ")) continue;
    if (SKIP_REFS.some((skip) => ref.includes(skip))) continue;

    if (!PREFIXES.some((prefix) => existsSync(path.join(ROOT, prefix + ref)))) {
      fail(
        "죽은 참조",
        `docs/plan.md → \`${ref}\` 가 저장소에 없다. 옮겼으면 경로를, 지웠으면 문장을 고칠 것(R6).`,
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

function checkRuleSurfaces() {
  for (const line of contentLines(read("docs/rules.md"))) {
    const row = line.match(/^\|\s*(R\d+)\s*\|[^|]*\|([^|]*)\|/);
    if (!row) continue;

    for (const [, span] of row[2].matchAll(/`([^`\n]+)`/g)) {
      const ref = span.trim().replace(/^\//, ""); // `/design.md`는 저장소 루트다
      if (surfaceExists(ref)) continue;
      fail(
        "죽은 표면",
        `docs/rules.md ${row[1]} 「코드 표면」 → \`${span}\` 가 저장소에 없다.\n` +
          `      옮겼으면 칸의 경로를, 표면이 사라졌으면 칸을 —로 고칠 것(R6).`,
      );
    }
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

const input = await hookInput();

// PostToolUse — 편집한 게 docs/*.md가 아니면 아무 일도 하지 않는다(거의 항상 여기서 끝난다)
if (MODE === "--post-edit") {
  const edited = input?.tool_input?.file_path ?? "";
  const rel = path
    .relative(ROOT, path.resolve(ROOT, edited))
    .replaceAll("\\", "/");
  if (!rel.startsWith("docs/") || !rel.endsWith(".md")) process.exit(0);
}

// Stop — 훅이 부른 continue에서 또 걸리면 무한루프다. 턴당 한 번만 건다.
if (MODE === "--stop" && input?.stop_hook_active) process.exit(0);

checkClosedSections();
checkFileRefs();
checkRuleSurfaces();

if (violations.length > 0) {
  console.error(
    `문서 위생 검사 실패 — ${violations.length}건 (AGENT.md 「문서 규칙」)\n`,
  );
  for (const v of violations) console.error(`  ${v}\n`);
  process.exit(2);
}
