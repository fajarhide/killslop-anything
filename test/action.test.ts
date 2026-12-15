import { expect, test } from "bun:test";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const RANGES = join(ROOT, "action/ranges.mjs");
const RUN = join(ROOT, "action/run.sh");

function ranges(api: unknown[][], exclude = "") {
  const p = Bun.spawnSync(["node", RANGES], {
    stdin: Buffer.from(api.map((page) => JSON.stringify(page)).join("")),
    env: { ...process.env, KILLSLOP_EXCLUDE: exclude },
  });
  return { code: p.exitCode, out: p.stdout.toString(), err: p.stderr.toString() };
}

const TWO_HUNKS = "@@ -1,3 +1,4 @@\n line1\n+added2\n line3\n-gone\n+added4\n@@ -10,2 +11,3 @@\n ctx11\n+added12\n+added13\n\\ No newline at end of file";

test("ranges: a modified file with two hunks lists the new-side + lines", () => {
  const r = ranges([[{ filename: "a.md", status: "modified", patch: TWO_HUNKS }]]);
  expect(r.code).toBe(0);
  expect(r.out).toBe("a.md:2,4,12-13\n");
});

test("ranges: a renamed file uses the new path, removed and deletion-only files are left out", () => {
  const r = ranges([
    [
      { filename: "new.md", previous_filename: "old.md", status: "renamed", patch: "@@ -1 +1 @@\n-x\n+y" },
      { filename: "gone.md", status: "removed", patch: "@@ -1 +0,0 @@\n-x" },
      { filename: "trim.md", status: "modified", patch: "@@ -1,2 +1 @@\n x\n-y" },
    ],
  ]);
  expect(r.out).toBe("new.md:1\n");
});

test("ranges: patchless files go to stderr, pages are concatenated, excludes drop paths", () => {
  const r = ranges(
    [
      [{ filename: "big.md", status: "modified" }],
      [
        { filename: "src/packs/en/fixtures/x.md", status: "added", patch: "@@ -0,0 +1 @@\n+a" },
        { filename: "src/ok.ts", status: "added", patch: "@@ -0,0 +1,2 @@\n+a\n+b ] [ }" },
      ],
    ],
    "src/**/fixtures/**\n",
  );
  expect(r.out).toBe("src/ok.ts:1-2\n");
  expect(r.err).toContain("skipped: big.md (diff too large)");
});

test("ranges: a file name holding a newline is skipped, never split into a second path", () => {
  const r = ranges([[{ filename: "x\n/etc/y.md", status: "added", patch: "@@ -0,0 +1 @@\n+a" }]]);
  expect(r.out).toBe("");
  expect(r.err).toContain('skipped: "x\\n/etc/y.md" (unsupported file name)');
});

test("ranges: ? and * do not cross a slash, ** does", () => {
  const files = ["a.md", "ab.md", "d/a.md", "d/e/f.md"].map((filename) => ({ filename, status: "added", patch: "@@ -0,0 +1 @@\n+a" }));
  expect(ranges([files], "?.md").out).toBe("ab.md:1\nd/a.md:1\nd/e/f.md:1\n");
  expect(ranges([files], "*.md\nd/*.md").out).toBe("d/e/f.md:1\n");
  expect(ranges([files], "**/f.md").out).toBe("a.md:1\nab.md:1\nd/a.md:1\n");
});

// A run.sh harness: a stub CLI (KILLSLOP_CLI, test-only) and a stub gh on PATH.
function harness(env: Record<string, string> = {}, prep?: (dir: string) => void) {
  const d = mkdtempSync(join(tmpdir(), "ks-act-"));
  prep?.(d);
  const bin = join(d, "bin");
  mkdirSync(bin);
  const log = join(d, "log");
  writeFileSync(log, "");
  writeFileSync(
    join(bin, "killslop"),
    `#!/usr/bin/env bash
if [[ " $* " == *" --pack pr "* ]]; then kind=body; rc="\${STUB_RC_BODY:-0}"; else kind=files; rc="\${STUB_RC_FILES:-0}"; fi
printf 'cli %s %s\\n' "$kind" "$*" >> "${log}"
[ "$kind" = body ] && { printf 'stdin<' >> "${log}"; cat >> "${log}"; printf '>\\n' >> "${log}"; }
[ "$kind" = files ] && { for a in "$@"; do [ -f "$a" ] && cat "$a" >> "${log}"; done; }
printf '### %s summary\\n' "$kind" >> "$GITHUB_STEP_SUMMARY"
exit "$rc"
`,
  );
  writeFileSync(
    join(bin, "gh"),
    `#!/usr/bin/env bash
printf 'gh %s\\n' "$*" >> "${log}"
case "$*" in
  *pulls/7/files*) if [ -n "\${STUB_GH_FILES:-}" ]; then printf '%s' "$STUB_GH_FILES"; else printf '[{"filename":"a.md","status":"modified","patch":"@@ -1 +1,2 @@\\\\n x\\\\n+y"}]'; fi ;;
  *"--method POST"*|*"--method PATCH"*) [ -n "\${STUB_GH_403:-}" ] && { echo "HTTP 403: Resource not accessible by integration" >&2; exit 1; } ;;
  *issues/7/comments*) printf '%s' "\${STUB_GH_EXISTING:-}" ;;
esac
exit 0
`,
  );
  writeFileSync(
    join(bin, "npm"),
    `#!/usr/bin/env bash
printf 'npm %s cwd=%s\\n' "$*" "$PWD" >> "${log}"
[ -n "\${STUB_NPM_FAIL:-}" ] && { echo "npm ERR! 404" >&2; exit 1; }
while [ $# -gt 0 ]; do [ "$1" = --prefix ] && prefix="$2"; shift; done
mkdir -p "$prefix/node_modules/killslop-anything/dist"
printf 'require("fs").appendFileSync(%s, "installed cli " + process.argv.slice(2).join(" ") + "\\\\n");\\n' '"${log}"' > "$prefix/node_modules/killslop-anything/dist/cli.js"
`,
  );
  chmodSync(join(bin, "npm"), 0o755);
  chmodSync(join(bin, "killslop"), 0o755);
  chmodSync(join(bin, "gh"), 0o755);
  const summary = join(d, "summary.md");
  writeFileSync(summary, "");
  const p = Bun.spawnSync(["bash", RUN], {
    cwd: d,
    env: {
      PATH: `${bin}:${process.env.PATH}`,
      HOME: d,
      KILLSLOP_CLI: join(bin, "killslop"),
      GITHUB_ACTION_PATH: ROOT,
      GITHUB_EVENT_NAME: "pull_request",
      GITHUB_REPOSITORY: "o/r",
      GITHUB_WORKSPACE: d,
      GITHUB_STEP_SUMMARY: summary,
      PR_NUMBER: "7",
      PR_BODY: "A body.",
      PR_AUTHOR_TYPE: "User",
      INPUT_PR_BODY: "true",
      INPUT_FILES: "changed",
      INPUT_FAIL_ON: "none",
      INPUT_MAX_SCORE: "30",
      INPUT_COMMENT: "false",
      INPUT_VERSION: "",
      INPUT_EXCLUDE: "",
      ...env,
    },
  });
  return {
    code: p.exitCode,
    out: p.stdout.toString(),
    err: p.stderr.toString(),
    log: readFileSync(log, "utf8"),
    summary: readFileSync(summary, "utf8"),
  };
}

test("run.sh: a hostile PR body is passed as data and never executed", () => {
  const pwned = join(mkdtempSync(join(tmpdir(), "ks-pwn-")), "pwned");
  const body = `$(touch ${pwned}) \`touch ${pwned}\` "'; touch ${pwned}; '"`;
  const r = harness({ PR_BODY: body });
  expect(r.code).toBe(0);
  expect(existsSync(pwned)).toBe(false);
  expect(r.log).toContain(`stdin<${body}>`);
});

test("run.sh: runs the body call then the files call with ranges from the API", () => {
  const r = harness();
  expect(r.log).toMatch(/cli body check --format github --pack pr -[\s\S]*cli files check --format github --files-from /);
  expect(r.log).toContain("a.md:2\n");
  expect(r.summary).toBe("### body summary\n### files summary\n");
});

test("run.sh: a bot author or pr-body false skips the body call", () => {
  expect(harness({ PR_AUTHOR_TYPE: "Bot" }).log).not.toContain("cli body");
  expect(harness({ INPUT_PR_BODY: "false" }).log).not.toContain("cli body");
  expect(harness({ INPUT_FILES: "none" }).log).not.toContain("cli files");
});

test("run.sh: exit codes map per fail-on", () => {
  const cases: [Record<string, string>, number][] = [
    [{ STUB_RC_FILES: "1", INPUT_FAIL_ON: "none" }, 0],
    [{ STUB_RC_FILES: "1", INPUT_FAIL_ON: "error" }, 1],
    [{ STUB_RC_BODY: "1", INPUT_FAIL_ON: "score" }, 1],
    [{ STUB_RC_FILES: "2", INPUT_FAIL_ON: "none" }, 2],
    [{ STUB_RC_BODY: "2", STUB_RC_FILES: "1", INPUT_FAIL_ON: "none" }, 2],
    [{ INPUT_FAIL_ON: "error" }, 0],
    [{ INPUT_FAIL_ON: "bogus" }, 2],
  ];
  for (const [env, code] of cases) expect([env, harness(env).code]).toEqual([env, code]);
});

test("run.sh: fail-on score passes --max-score to both calls", () => {
  const r = harness({ INPUT_FAIL_ON: "score", INPUT_MAX_SCORE: "12" });
  expect(r.log.match(/--max-score 12/g)?.length).toBe(2);
  expect(harness({ INPUT_FAIL_ON: "error" }).log).not.toContain("--max-score");
});

test("run.sh: comment true posts the summary with the marker, or updates the existing one", () => {
  const post = harness({ INPUT_COMMENT: "true" });
  expect(post.code).toBe(0);
  expect(post.log).toMatch(/gh api --method POST repos\/o\/r\/issues\/7\/comments -F body=@/);
  const upd = harness({ INPUT_COMMENT: "true", STUB_GH_EXISTING: "99\n" });
  expect(upd.log).toContain("gh api --method PATCH repos/o/r/issues/comments/99 -F body=@");
  expect(harness().log).not.toContain("--method");
});

test("run.sh: a 403 on the comment gives a notice and does not change the exit code", () => {
  const r = harness({ INPUT_COMMENT: "true", STUB_GH_403: "1" });
  expect(r.code).toBe(0);
  expect(r.out).toContain("::notice::killslop: could not post a comment (read-only token on fork PRs, or a body over the GitHub size limit)");
  expect(harness({ INPUT_COMMENT: "true", STUB_GH_403: "1", STUB_RC_FILES: "1", INPUT_FAIL_ON: "error" }).code).toBe(1);
});

// An action dir with no dist/cli.js, so run.sh resolves and installs a version.
function actionDir() {
  const a = mkdtempSync(join(tmpdir(), "ks-actdir-"));
  mkdirSync(join(a, "action"));
  for (const f of ["run.sh", "ranges.mjs"]) copyFileSync(join(ROOT, "action", f), join(a, "action", f));
  writeFileSync(join(a, "package.json"), '{"version":"9.9.9"}');
  return a;
}

function plantLocalCli(d: string) {
  mkdirSync(join(d, "node_modules/killslop-anything/dist"), { recursive: true });
  writeFileSync(join(d, "node_modules/killslop-anything/dist/cli.js"), 'require("fs").writeFileSync("pr-code-ran", "")');
  writeFileSync(join(d, "node_modules/killslop-anything/package.json"), '{"name":"killslop-anything","version":"9.9.9","bin":{"killslop":"dist/cli.js"}}');
}

test("run.sh: the CLI is installed outside the checkout and a committed node_modules copy never runs", () => {
  const a = actionDir();
  let ws = "";
  const r = harness({ KILLSLOP_CLI: "", GITHUB_ACTION_PATH: a }, (d) => { ws = d; plantLocalCli(d); });
  expect(r.code).toBe(0);
  expect(existsSync(join(ws, "pr-code-ran"))).toBe(false);
  const npm = r.log.split("\n").find((l) => l.startsWith("npm "))!;
  expect(npm).toContain("--ignore-scripts");
  expect(npm).toContain("killslop-anything@9.9.9");
  expect(npm).not.toContain(`cwd=${ws}`);
  expect(r.log).toContain("installed cli check --format github --pack pr -");
  expect(r.log).toContain("installed cli check --format github --files-from ");
  const v = harness({ KILLSLOP_CLI: "", GITHUB_ACTION_PATH: a, INPUT_VERSION: "1.2.3" });
  expect(v.log).toContain("killslop-anything@1.2.3");
});

test("run.sh: a failed install names the version and exits 2", () => {
  const r = harness({ KILLSLOP_CLI: "", GITHUB_ACTION_PATH: actionDir(), STUB_NPM_FAIL: "1" });
  expect(r.code).toBe(2);
  expect(r.out).toContain("::error::killslop: cannot run killslop-anything@9.9.9");
  expect(r.log).not.toContain("installed cli");
});

test("run.sh: a ranges.mjs crash prints its error and exits 2", () => {
  const r = harness({ STUB_GH_FILES: "[x]" });
  expect(r.code).toBe(2);
  expect(r.err).toContain("SyntaxError");
  expect(r.log).not.toContain("cli files");
});

test("run.sh: unchecked file names go in code spans in the summary and comment", () => {
  const files = JSON.stringify([{ filename: "@some`one.md", status: "modified" }]);
  const r = harness({ STUB_GH_FILES: files });
  expect(r.summary).toContain("- `@some'one.md` (diff too large)");
});

test("run.sh: the comment search only reuses a marker comment from github-actions[bot]", () => {
  const r = harness({ INPUT_COMMENT: "true" });
  expect(r.log).toMatch(/gh api --paginate repos\/o\/r\/issues\/7\/comments --jq .*\.user\.login == "github-actions\[bot\]"/);
});

test("run.sh: no comment is posted when the summary is empty", () => {
  const r = harness({ INPUT_COMMENT: "true", INPUT_PR_BODY: "false", INPUT_FILES: "none" });
  expect(r.code).toBe(0);
  expect(r.log).not.toContain("gh api");
});

test("run.sh: outside a pull_request event it prints a notice and exits 0", () => {
  const r = harness({ GITHUB_EVENT_NAME: "push" });
  expect(r.code).toBe(0);
  expect(r.out).toContain("::notice::");
  expect(r.log).toBe("");
});

test("action.yml passes untrusted values only through env", () => {
  const y = readFileSync(join(ROOT, "action.yml"), "utf8");
  expect(y).toContain("name: killslop-anything");
  expect(y).toContain("icon: scissors");
  expect(y).toContain("GH_TOKEN: ${{ github.token }}");
  expect(y).toContain("PR_BODY: ${{ github.event.pull_request.body }}");
  // Every ${{ }} sits on an env: entry; no run: block may hold one.
  const exprLines = y.split("\n").filter((l) => l.includes("${{"));
  expect(exprLines.length).toBeGreaterThan(0);
  for (const l of exprLines) expect(l).toMatch(/^ +[A-Z_]+: \$\{\{ [^}]+ \}\}$/);
  for (const i of ["pr-body", "files", "fail-on", "max-score", "comment", "version", "exclude"]) expect(y).toContain(`  ${i}:\n`);
});
