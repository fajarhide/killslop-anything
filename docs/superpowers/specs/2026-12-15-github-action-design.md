# GitHub Action design

Date: 2026-12-15. The "GitHub Action" item of release 3 in ROADMAP.md, moved ahead by the owner.

## Intent

Make killslop run on every pull request of any repo with one `uses:` line. The goal is reach: each install shows the tool to everyone who opens a PR there, and every `uses: fajarhide/killslop-anything@v0` line points readers to this repo, so stars land in one place.

## Goals

- `action.yml` at the root of this repo, usable as `uses: fajarhide/killslop-anything@v0`.
- It checks the PR body with the `pr` pack and the files the PR changes with the pack each file picks.
- Findings show as annotations on "Files changed" and as a full report in the job summary. Both work on pull requests from forks.
- Notes only by default: the step passes even when it finds slop. Failing is opt-in.
- An opt-in PR comment, updated in place, for repos whose token may write.
- Listed on GitHub Marketplace.

## Non-goals

- Autofix commits or suggested-change comments.
- Running a model (standing product decision).
- Checking files the PR did not change.
- A separate action repo. Stars stay on this one.

## Anti-goals

- A failing check on someone's PR because they installed the action to try it.
- `pull_request_target` or any setup that runs PR code with a write token.
- Interpolating the PR body or file names into a shell line (script injection).
- A new runtime dependency.

## Approaches

1. **Composite action in this repo, picked by the owner.** `action.yml` runs the published CLI through `npx`, pinned to the version in the repo's own `package.json` at the action's ref. The CLI gains a GitHub output format. Little new code, works on forks, stars stay here.
2. A separate `killslop-action` repo. Tidier for Marketplace, but splits stars. Rejected.
3. A JavaScript action with the GitHub toolkit and an API-managed comment. Needs a bundle and dependencies, and comments still fail on forks. Rejected.

## The action

### Inputs

| input | default | meaning |
| --- | --- | --- |
| `pr-body` | `true` | Check the PR body with the `pr` pack. |
| `files` | `changed` | `changed` checks the files the PR changed; `none` skips files. |
| `fail-on` | `none` | `none`: never fail on findings. `error`: fail on any error-level finding. `score`: fail when a score is above `max-score`. |
| `max-score` | `30` | Used only with `fail-on: score`. |
| `comment` | `false` | Post or update one PR comment with the summary. |
| `version` | (unset) | Override the npm version to run. Unset means the version in `package.json` at the action's ref. |

### Steps (composite)

1. Resolve the version: `version` input, else `package.json` in `${{ github.action_path }}`.
2. PR body: passed through an `env:` variable, written to a temp file with `printf '%s'`. Never placed in the script text.
3. Changed files: `gh api --paginate repos/{repo}/pulls/{n}/files` with `github.token` (read access works on forks), keeping files whose status is not `removed`, written one per line to a temp file. The caller's job must check out the PR head (`actions/checkout`), which the README example shows.
4. Run `npx --yes killslop-anything@<version> check --format github --files-from <list> [<body file> --pack pr]`. The PR body and the files run as two CLI calls, because `--pack pr` applies to the whole call.
5. Map the exit code: with `fail-on: none`, exit 1 (findings) becomes 0; exit 2 (bad input) always fails, because it means the action itself is misconfigured. `fail-on: score` adds `--max-score`.
6. With `comment: true`: post or update one comment marked `<!-- killslop -->` via `gh api`. A 403 (fork PR, read-only token) prints a notice and the step still passes.

The action outside a `pull_request` event prints a notice and passes.

### New CLI pieces

- **`--format github`** on `check`. Each finding becomes a workflow command: `::error`, `::warning` or `::notice` for error, warn and info, with `file`, `line`, `col`, `endLine`, `endColumn` and `title=<rule id>`; the message is the rule name and the match. Values are escaped per the workflow command rules (`%`, `\r`, `\n`, and `:` and `,` in properties). Findings in the PR body carry no `file`. When `GITHUB_STEP_SUMMARY` is set, the CLI appends a Markdown report: one table of path, pack, score and finding count, then every finding grouped by file. GitHub shows only the first 10 annotations of each level per step, so the summary is the full record and says so when annotations were cut.
- **`--files-from <path>`** on `check` and `fix`. Reads newline-separated paths and keeps only those a directory walk would take (source extensions and Markdown, `.txt` only with a prose `--pack`, generated files skipped, missing files skipped). It reuses the filter in `src/loaders/walk.ts`. An empty list is not an error: the CLI prints that no files matched and exits 0.

### Permissions

Default `contents: read` and `pull-requests: read`. `comment: true` needs `pull-requests: write`; the README says so.

## Docs and release

- README, README.id and README.zh: replace "Use it in CI" with the action (a minimal workflow with `actions/checkout` and the `uses:` line, the inputs table, the fork note), keeping the plain `npx` line for other CI systems.
- This repo dogfoods the action with `uses: ./` on its own pull requests, notes only.
- ROADMAP marks the GitHub Action done. CHANGELOG `## 0.4.0`. Version 0.4.0.
- Tags: after each release, the moving tag `v0` points to the latest `v0.x.y`. The README uses `@v0`.
- Marketplace: the owner drafts the release with "Publish this Action to the GitHub Marketplace" checked. That needs the Marketplace developer agreement and 2FA on the owner's account, so it is a manual step.

## Decided after the builder check

**Owner decision: only lines the PR added are judged.** Older findings in a changed file are not annotated, do not count toward `fail-on`, and appear only as one count per file in the summary ("12 older findings, not counted").

- **Line ranges.** `--files-from` accepts `path` or `path:<ranges>` per line, where ranges are `3-7,12,20-21` (1-based, inclusive). A line with ranges keeps only findings whose start line falls in a range; a bare path keeps all. The action builds the ranges from the `patch` field of the pull request files API: every `+` line of every hunk, counted on the new side. When the API gives no `patch` (very large or binary diffs), the file is skipped and the summary names it.
- **Score with ranges.** The score of a ranged file uses only the kept findings over the whole file's word count, so `fail-on: score` judges only new text.
- **Version and release order.** Publish to npm first, then push the `v0.x.y` tag and move `v0`. If `${{ github.action_path }}/dist/cli.js` exists, the action runs it instead of `npx`; this repo's CI builds before `uses: ./`, so dogfooding tests the branch's own CLI. If `npx` cannot fetch the version, the step fails with a message naming the version.
- **Unreadable files.** A file from `--files-from` that is binary or not valid UTF-8 is skipped with a note, the same as in a directory walk. Exit 2 stays for real misconfiguration.
- **Excludes.** Input `exclude`, newline-separated globs matched against paths, default empty. The PR body check is skipped when the PR author is a bot (`user.type == "Bot"`). Dogfooding excludes `src/packs/*/fixtures/**`, `test/corpus/**` and `showcase/*/*/before.*`.
- **Checkout.** The README example checks out `ref: ${{ github.event.pull_request.head.sha }}`, so line numbers match the PR head. Paths are relative to the workspace root; a missing file is skipped.
- **Two CLI calls.** Both always run. The action's result is 2 if either returned 2, else the `fail-on` mapping over the worse of the two.
- **Summary and comment.** The action points `GITHUB_STEP_SUMMARY` at a temp file for each CLI call, then appends that file to the real summary and, with `comment: true`, uses it as the comment body. Annotations are emitted errors first, then warnings, then notices, so the per-step cap of 10 per level shows the worst ones.
- **Marketplace name and branding.** `name: killslop-anything` (matches the repo and npm), `branding: icon: scissors, color: green`.

## Left to the builder

- Exact summary layout and the comment body (the same Markdown as the summary is fine).
- Shell details of the composite steps, as long as no untrusted value is interpolated into script text.
- How the `fix` command uses `--files-from` (same filter, writes as today).
