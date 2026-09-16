import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

test("Stop requires a current review and passing checks, including on continuation", () => {
  const root = mkdtempSync(path.join(tmpdir(), "snipcut-doc-gate-"));
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  };
  const git = (...args) => execFileSync("git", args, { cwd: root, stdio: "pipe" });
  const run = (mode, input = {}) => spawnSync(process.execPath, ["scripts/doc-review-check.mjs", mode], {
    cwd: root, input: JSON.stringify(input), encoding: "utf8", timeout: 20000,
  });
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
  } finally {
    // mkdtemp가 반환한 전용 디렉터리만 삭제한다.
    assert.equal(path.dirname(root), path.resolve(tmpdir()));
    assert.ok(path.basename(root).startsWith("snipcut-doc-gate-"));
    rmSync(root, { recursive: true, force: true });
  }
});
