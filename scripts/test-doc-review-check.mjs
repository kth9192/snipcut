import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

test("Stop requires a current review and passing checks, including on continuation", () => {
  const root = mkdtempSync(path.join(tmpdir(), "snipcut-doc-gate-"));
  const git = (...args) => execFileSync("git", args, { cwd: root, stdio: "pipe" });
  const run = (mode, input = {}) => spawnSync(process.execPath, ["scripts/doc-review-check.mjs", mode], {
    cwd: root, input: JSON.stringify(input), encoding: "utf8", timeout: 20000,
  });
  // 편집 훅 봉투. **편집은 반드시 `--touch`를 동반한다** — 실제 하네스가 그렇고, 이걸
  // 빼고 쓰면 Stop이 「이번 턴 편집 없음」 분기로 빠져 막지 않는다(그 분기가 들어온 뒤로
  // 이 파일의 단언 대부분이 조용히 무의미해져 있었다).
  const touch = (file) => run("--touch", { tool_name: "Edit", tool_input: { file_path: file } });
  const touched = () => existsSync(path.join(root, ".doc-review/touched.json"));
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
    touch(file);
  };
  const review = () => {
    const result = run("--snapshot");
    assert.equal(result.status, 0, result.stderr);
    const state = JSON.parse(result.stdout);
    write(".doc-review/review.json", JSON.stringify({
      fingerprint: state.fingerprint, files: state.changed,
      scope: "isolated fixture", evidence: "fixture content", authorization: "test",
      duplication: "fixture only", limitations: "static checker stubs",
    }));
    return state;
  };
  try {
    write(".gitignore", ".doc-review/\n");
    write("docs/plan.md", "## Active\n");
    write("app/sample.tsx", "// baseline\n");
    write("scripts/docs-check.mjs", "process.exit(0);\n");
    write("scripts/design-check.mjs", "process.exit(0);\n");
    copyFileSync(fileURLToPath(new URL("./doc-review-check.mjs", import.meta.url)), path.join(root, "scripts/doc-review-check.mjs"));
    git("init", "--quiet");
    git("add", ".");
    git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "--quiet", "-m", "fixture");
    assert.equal(run("--stop").status, 2, "uninitialized checkout blocks");
    assert.equal(run("--snapshot").status, 2, "snapshot cannot silently initialize");
    assert.equal(run("--verify").status, 2, "verification cannot silently initialize");
    assert.equal(run("--start").status, 0);
    assert.equal(run("--stop").status, 0, "clean repository");
    write("docs/plan.md", "## Committed before review\n");
    git("add", ".");
    git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "--quiet", "-m", "unreviewed");
    assert.equal(run("--stop").status, 2, "clean worktree after commit still requires review");
    review();
    assert.equal(run("--verify").status, 0);
    assert.equal(run("--stop").status, 0);
    write("docs/plan.md", "## Changed\n");
    assert.equal(run("--stop").status, 2, "missing review blocks");
    assert.equal(run("--stop", { stop_hook_active: true }).status, 2, "continuation cannot bypass");
    review();
    assert.equal(run("--stop").status, 2, "review without verification blocks");
    assert.equal(run("--verify").status, 0);
    assert.equal(run("--stop").status, 0);
    write("app/sample.tsx", "// changed comment\n");
    assert.equal(run("--stop").status, 2, "comment edit invalidates receipt");
    git("add", "app/sample.tsx");
    review();
    assert.equal(run("--verify").status, 0);
    write("app/sample.tsx", "// partially staged comment\n");
    git("add", "app/sample.tsx");
    write("app/sample.tsx", "// changed comment\n");
    assert.equal(run("--stop").status, 2, "index-only change invalidates verification");
    write("docs/new note.md", "new evidence\n");
    git("mv", "docs/plan.md", "docs/renamed.md");
    touch("docs/renamed.md"); // git 명령으로 바뀐 것도 편집이다 — 훅이 없으니 직접 찍는다
    const state = review();
    for (const file of ["app/sample.tsx", "docs/new note.md", "docs/plan.md", "docs/renamed.md"]) {
      assert.ok(state.changed.includes(file), file);
    }
    assert.equal(run("--verify").status, 0);
    assert.equal(run("--stop").status, 0);
    write("scripts/docs-check.mjs", "console.error('fixture violation'); process.exit(2);\n");
    review();
    const failed = run("--verify");
    assert.equal(failed.status, 2);
    assert.match(failed.stderr, /fixture violation/);
    assert.equal(run("--stop").status, 2, "failing checks block even with old receipt");
    write("scripts/docs-check.mjs", "process.exit(0);\n");
    review();
    assert.equal(run("--verify").status, 0);
    const report = JSON.parse(readFileSync(path.join(root, ".doc-review/review.json")));
    report.evidence = "changed after verification";
    write(".doc-review/review.json", JSON.stringify(report));
    assert.equal(run("--stop").status, 2, "report edit invalidates receipt");
    assert.equal(run("--verify").status, 0);
    assert.equal(run("--stop").status, 0);

    // --record는 fingerprint를 스스로 채울 뿐, 근거 필드·files 대조·정적 검사는 --verify와 같다.
    const fields = {
      scope: "isolated fixture", evidence: "fixture content", authorization: "test",
      duplication: "fixture only", limitations: "static checker stubs",
    };
    const changedNow = () => JSON.parse(run("--snapshot").stdout).changed;
    write("docs/renamed.md", "## Recorded\n");
    let changed = changedNow();
    const partial = run("--record", { ...fields, files: changed.slice(1) });
    assert.equal(partial.status, 2, "record still compares files");
    assert.ok(partial.stderr.includes(`빠짐: ${JSON.stringify([changed[0]])}`), partial.stderr);
    assert.equal(run("--record", { files: changed }).status, 2, "record still requires review fields");
    assert.equal(run("--record", ["not", "an", "object"]).status, 2, "record rejects non-object input");
    assert.equal(run("--stop").status, 2, "failed record leaves the gate up");
    write("scripts/docs-check.mjs", "console.error('fixture violation'); process.exit(2);\n");
    const checkFailed = run("--record", { ...fields, files: changedNow() });
    assert.equal(checkFailed.status, 2);
    assert.match(checkFailed.stderr, /fixture violation/, "record runs static checks");
    write("scripts/docs-check.mjs", "process.exit(0);\n");
    changed = changedNow();
    const recorded = run("--record", { ...fields, fingerprint: "ignored", files: changed });
    assert.equal(recorded.status, 0, recorded.stderr);
    assert.equal(touched(), false, "record lowers the gate");
    assert.equal(run("--stop").status, 0);
    assert.equal(run("--verify").status, 0, "record writes a report that --verify accepts");

    // 저장소 밖 편집은 이 저장소의 일이 아니다. 표식이 서면 Stop이 **남의 미검증 변경으로**
    // 턴을 막는다 — 2026-09-22에 실제로 겪었고(메모리 파일 편집), 그 자리가 여기다.
    // 직전 --verify가 표식을 내렸다. 여기서 저장소 파일을 고치되 표식은 찍지 않는다.
    writeFileSync(path.join(root, "docs/renamed.md"), "## Unverified again\n");
    touch(path.join(tmpdir(), "outside-the-repo.md"));
    assert.equal(touched(), false, "out-of-root edit leaves no touch mark");
    const notified = run("--stop");
    assert.equal(notified.status, 0, "out-of-root edit does not block the turn");
    assert.match(notified.stderr, /이번 턴 편집 없음/);

    // 반대쪽 — 경로를 못 뽑으면(봉투 모양이 바뀌면) 표식을 찍어 게이트를 세운다.
    assert.equal(run("--touch", { tool_name: "Bash", tool_input: { unknown: 1 } }).status, 0);
    assert.equal(touched(), true, "unparsable envelope still raises the gate");
    assert.equal(run("--stop").status, 2, "unverified change blocks once the gate is up");
  } finally {
    // mkdtemp가 반환한 전용 디렉터리만 삭제한다.
    assert.equal(path.dirname(root), path.resolve(tmpdir()));
    assert.ok(path.basename(root).startsWith("snipcut-doc-gate-"));
    rmSync(root, { recursive: true, force: true });
  }
});
