# GitHub Action Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `uses: fajarhide/killslop-anything@v0`, a notes-only GitHub Action that checks a PR body and the lines a PR added, released as 0.4.0.

**Architecture:** The CLI gains `--files-from` (paths with optional line ranges, filtered like a directory walk) and `--format github` (workflow-command annotations plus a Markdown summary). A composite `action.yml` at the repo root fetches the PR's changed files and their added lines, writes them to a list, runs the CLI twice (files, then PR body), maps exit codes per `fail-on`, and optionally posts one comment.

**Tech Stack:** TypeScript CLI (Bun for dev, Node 18.3+ at runtime), composite GitHub Action with bash, `gh` and `node` from the runner, `diff` as the only runtime dependency.

**Spec:** `docs/superpowers/specs/2026-12-15-github-action-design.md`

## Global Constraints

- No new runtime dependency, no model call, no `pull_request_target`.
- No untrusted value (PR body, file names, titles) is interpolated into script text; they travel through `env:` and files.
- Defaults: `pr-body: true`, `files: changed`, `fail-on: none`, `max-score: 30`, `comment: false`, `exclude` empty, `version` unset.
- Exit codes: CLI keeps 0 clean, 1 findings, 2 misconfiguration. The action fails on any 2; on 1 only per `fail-on`.
- Annotations order: error, then warning, then notice.
- All code runs on az-ind under `/mnt`, never on the Mac: `git ls-files -co --exclude-standard | COPYFILE_DISABLE=1 tar --no-xattrs -cf - -T - | ssh az-ind 'rm -rf /mnt/ks-test && mkdir -p /mnt/ks-test && tar -x -C /mnt/ks-test && cd /mnt/ks-test && export PATH=$HOME/.bun/bin:$PATH && bun install --frozen-lockfile >/dev/null && bun test'`
- No U+2014 or U+2013 in anything written. Plain `git commit`, no identity override flags, no push.

## Review Focus

1. A PR body or file name holding `$(...)`, backticks, quotes or newlines: never executed (Task 3 test with a hostile body file and name).
2. A fork PR with `comment: true`: the comment is skipped with a notice and the step passes (Task 3 script handles a 403).
3. A changed file whose only added lines are clean, in a file full of old slop: zero annotations, exit 0, summary shows the older count (Task 1 and 2 tests).
4. A rename, a deleted file, a binary file and a file over the API patch limit in the same PR: none fails the step (Task 3 ranges script tests).
5. Annotation values holding `%`, `:`, `,` or a newline: rendered literally (Task 2 escape test).

---

### Task 1: `--files-from` with line ranges

**Files:**
- Modify: `src/loaders/walk.ts` (export the filter), `src/cli.ts`
- Test: `test/cli-files-from.test.ts` (create)

**Interfaces:**
- Produces: `acceptsPath(path: string, pack?: Pack): boolean` in `walk.ts`, the same test the directory walk applies to one file (extension, `.txt` only with a prose pack, generated marker). `check` and `fix` accept `--files-from <file>`: each non-empty line is `path` or `path:<ranges>` (`3-7,12`, 1-based, inclusive). Paths not accepted, missing, binary or invalid UTF-8 are skipped with a stderr note and never cause exit 2. For a ranged path, findings whose start line is outside every range are dropped before output, scoring and exit code; the dropped count is kept per file as `older`. `--json` adds `older` to each report entry. An empty list prints `killslop: no files matched` to stderr and exits 0.

- [ ] **Step 1: Write failing tests** (run the built CLI or `main` in-process like `test/cli.test.ts` does):
  - A list with `a.md:2` where line 1 holds an error finding and line 2 is clean: no findings, exit 0, `--json` shows `older: 1`.
  - Same file with `a.md:1`: the finding is reported, exit 1.
  - A list with `img.png`, `missing.md`, `data.txt` (no `--pack`), a Latin-1 `old.md`: exit 0, each named on stderr.
  - Empty list: exit 0, stderr `killslop: no files matched`.
  - `fix --write --files-from` with a range fixes only findings starting inside the range.
- [ ] **Step 2: Run on az-ind:** `bun test test/cli-files-from.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Reuse `acceptsPath` inside `expandPaths`. Score with kept findings only.
- [ ] **Step 4: Run on az-ind:** `bun test`. Expected: PASS.
- [ ] **Step 5: Commit:** `Add --files-from with line ranges`

### Task 2: `--format github`

**Files:**
- Create: `src/core/github.ts`
- Modify: `src/cli.ts`
- Test: `test/core/github.test.ts` (create)

**Interfaces:**
- Consumes: the `check` report entries `{ path, pack, score, findings, older? }`.
- Produces: `githubAnnotations(report): string` and `githubSummary(report, notes: string[]): string` in `src/core/github.ts`; `check --format github` prints the annotations to stdout (errors, then warnings, then notices) and, when `GITHUB_STEP_SUMMARY` is set, appends the summary to that file. `--format` accepts `text` (default), `json` (same as `--json`) and `github`; anything else is a usage error.

- [ ] **Step 1: Write failing tests:**
  - Severity mapping: error to `::error`, warn to `::warning`, info to `::notice`, with `file`, `line`, `col`, `endLine`, `endColumn`, `title=<rule id>`.
  - Escaping: message data escapes `%` `\r` `\n` as `%25` `%0D` `%0A`; property values also escape `:` and `,` as `%3A` `%2C`.
  - A report entry whose path is `<stdin>` or a PR body file passed with `--pack pr` emits annotations without `file`.
  - Order: a report with a notice first and an error last prints the error first.
  - Summary: a table row per entry (path, pack, score, findings), every finding listed under its file, a line `N older findings, not counted` when `older > 0`, the skipped-file notes, and a line saying annotations beyond 10 per level are only in the summary when any level has more than 10.
- [ ] **Step 2: Run on az-ind:** `bun test test/core/github.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** in `src/core/github.ts`; CLI collects skipped-file notes from Task 1 and passes them to the summary.
- [ ] **Step 4: Run on az-ind:** `bun test`. Expected: PASS.
- [ ] **Step 5: Commit:** `Add GitHub annotations and job summary output`

### Task 3: The composite action

**Files:**
- Create: `action.yml`, `action/ranges.mjs`, `action/run.sh`
- Test: `test/action.test.ts` (create)

**Interfaces:**
- `action/ranges.mjs` (plain Node, no dependencies): reads the pull request files API JSON array (concatenated pages) from stdin and the `exclude` globs from `KILLSLOP_EXCLUDE` (newline-separated); writes the `--files-from` list to stdout: one `path:<ranges>` line per file with status other than `removed` and with added lines; files without a `patch` field go to stderr as `skipped: <path> (diff too large)`; files matching an exclude glob are left out. Glob support: `*`, `**`, `?`.
- `action/run.sh`: the whole flow, reading only environment variables (`INPUT_*` style names set by `action.yml`, `GITHUB_*`, `PR_BODY`, `PR_AUTHOR_TYPE`). Chooses the CLI: `$GITHUB_ACTION_PATH/dist/cli.js` if it exists, else `npx --yes killslop-anything@<version>` where version is the input or `package.json` at `$GITHUB_ACTION_PATH`; fails with `killslop: cannot run killslop-anything@<version>` when npx fails to start. Runs the files call and the body call (body skipped when `PR_AUTHOR_TYPE` is `Bot` or `pr-body` is false), each with `GITHUB_STEP_SUMMARY` pointed at its own temp file, appends both to the real summary, maps exit codes (any 2 fails; 1 fails only when `fail-on` is `error` or `score`; `score` adds `--max-score`). With `comment: true`, posts or updates the comment holding `<!-- killslop -->` through `gh api`; a failed post prints `::notice::killslop: could not post a comment (read-only token on fork PRs)` and does not change the exit code. Outside a `pull_request` event prints a notice and exits 0.
- `action.yml`: `name: killslop-anything`, description, `branding: { icon: scissors, color: green }`, the inputs from the spec, one composite step that passes PR fields through `env:` and runs `bash "$GITHUB_ACTION_PATH/action/run.sh"`.

- [ ] **Step 1: Write failing tests:**
  - `ranges.mjs` on a fixture API array: a modified file with two hunks gives the right `+` line numbers; a renamed file uses the new path; `removed` and patchless files are left out (patchless reported on stderr); an exclude `src/**/fixtures/**` drops a matching path.
  - `run.sh` on az-ind with a stub CLI (an env var `KILLSLOP_CLI` overriding the command, used only by tests) and a stub `gh` on `PATH`: a `PR_BODY` of `$(touch /tmp/pwned)` with backticks and quotes never creates the file; exit mapping table (CLI 1 with `fail-on: none` gives 0, with `error` gives 1; any 2 gives 2); a stub `gh` that returns 403 on the comment post gives exit 0 and the notice line.
- [ ] **Step 2: Run on az-ind:** `bun test test/action.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `ranges.mjs`, `run.sh`, `action.yml`. `run.sh` uses `set -euo pipefail` and quotes every expansion.
- [ ] **Step 4: Run on az-ind:** `bun test`. Expected: PASS. Also run `shellcheck action/run.sh` if shellcheck is installed there; fix its warnings.
- [ ] **Step 5: Commit:** `Add the killslop GitHub Action`

### Task 4: Dogfood, docs and version

**Files:**
- Modify: `.github/workflows/ci.yml`, `README.md`, `README.id.md`, `README.zh.md`, `ROADMAP.md`, `CHANGELOG.md`, `package.json` (`"version": "0.4.0"`, `files` adds `action.yml` and `action`)

- [ ] **Step 1: Dogfood.** In `ci.yml` add a job for `pull_request` only, after build: `actions/checkout` with `ref: ${{ github.event.pull_request.head.sha }}`, setup Bun, `bun install`, `bun run build`, then `uses: ./` with `exclude` set to `src/packs/*/fixtures/**`, `test/corpus/**` and `showcase/*/*/before.*`, and permissions `contents: read`, `pull-requests: read`.
- [ ] **Step 2: READMEs.** Replace "Use it in CI" in all three READMEs with: a minimal workflow (checkout of the PR head sha, then `uses: fajarhide/killslop-anything@v0`), the inputs table, the permissions line (`pull-requests: write` only for `comment: true`), the note that only added lines are judged, the fork note, and the plain `npx` line for other CI systems. Chinese and Indonesian text follow their files' style.
- [ ] **Step 3: ROADMAP and CHANGELOG.** ROADMAP marks the GitHub Action done in 0.4.0. CHANGELOG `## 0.4.0` lists the action, `--files-from`, `--format github`.
- [ ] **Step 4: Run on az-ind:** `bun test`, `bun run build`, `node dist/cli.js check README.md README.id.md README.zh.md CHANGELOG.md ROADMAP.md AGENTS.md skill/killslop/SKILL.md` (no error or warn), `git init -q && git add -A && bun scripts/check-dashes.ts`. Expected: all pass.
- [ ] **Step 5: Commit:** `Document the GitHub Action and bump to 0.4.0`
- [ ] **Step 6: PR body** to the SDD workspace, linted with `--pack pr`. It says the release order: publish 0.4.0 to npm, then tag `v0.4.0`, move `v0`, and the owner publishes the release to Marketplace by hand.
