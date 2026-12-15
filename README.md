# killslop-anything

Find AI slop, fix it, and see the before and after.

```text
$ npx killslop-anything diff showcase/prose-en/2/before.md showcase/prose-en/2/after.md
--- showcase/prose-en/2/before.md
+++ showcase/prose-en/2/after.md
@@ -1,3 +1,1 @@
-Great question! It's worth noting that the importer utilizes a streaming reader in order to handle large files. Additionally, it facilitates plugins. This robust design stands as a testament to the team's meticulous work.
-
-Overall, the importer is fast, flexible and reliable.
+The importer streams rows, so a 5 GB file needs 180 MB of memory instead of 7 GB. Plugins can rename columns, drop rows and add computed fields.
score 100 -> 0 (11 findings fixed)
```

The rules are deterministic. They run offline, in CI or in a git hook, and every finding names a line and a rule you can look up. Rewriting the flagged text is left to the coding agent you already use (Claude Code, Codex, Cursor), through the skill in this repo, so the tool itself never calls a model and costs nothing to run.

## Install

```sh
npx killslop-anything check README.md
```

Or install it once and use the short name:

```sh
npm install -g killslop-anything
killslop check README.md
```

Node 18 or newer.

## Commands

```sh
killslop check notes.md docs/*.md       # findings and a score from 0 to 100
killslop check --git HEAD               # the last commit message
gh pr view 12 --json body -q .body | killslop check --pack pr -
killslop fix notes.md                   # safe mechanical fixes, printed as a diff
killslop fix --write notes.md           # same, written to the file
killslop diff before.md after.md        # before and after with the score change
killslop rules --pack prose-id          # every rule in a pack
```

`check` exits 1 when a finding has severity `error` (dashes, for now) or when the score is above `--max-score N`, and 2 on bad input. `--json` prints machine-readable output.

Each input gets one pack. `--pack` wins (use `--pack pr` for a PR body, which has no subject line); commit messages get `commit`; other text gets `prose-en` or `prose-id` depending on the language. Code blocks, inline code, URLs and HTML comments are never checked.

## Commit hook

```sh
killslop hook install           # warns on a sloppy commit message
killslop hook install --block   # refuses the commit on error-level findings
killslop hook uninstall
```

The installer will not replace a `commit-msg` hook it did not write unless you pass `--force`.

## Agent skill

Copy `skill/killslop` into `~/.claude/skills/` for Claude Code. Codex and Cursor read `AGENTS.md`. Then ask the agent to "unslop" a file: it runs `check`, rewrites only the flagged spans, checks again and shows you the diff with the score change.

## What it covers

"Anything" means ten areas. Release 1 ships the first three; the core already has the types the others need.

| Area | Status |
| --- | --- |
| English prose | 20 rules, release 1 |
| Indonesian prose | 16 rules, release 1 |
| Commit messages and PR bodies | 10 rules plus the dash and word rules (`commit`); the same minus the subject-line rules for PR bodies (`pr`), release 1 |
| Web UI | planned, release 2 |
| Code | planned, release 2 |
| Docs | planned, release 3 |
| Diagrams | planned, release 3 |
| GitHub Action | planned, release 3 |
| Web demo and a slop leaderboard of models | planned, release 4 |
| Browser extension, motion and video | planned, release 5 |

## How this differs from similar projects

[kill-ai-slop](https://github.com/yetone/kill-ai-slop) and [unslop-anything](https://github.com/erkamyaman/unslop-anything) focus on UI and product copy, and skills such as [stop-slop](https://github.com/hardikpandya/stop-slop) and [no-ai-slop](https://github.com/petergyang/no-ai-slop) are prompts an agent follows. killslop-anything is a CLI with tested rules, a score and a before and after, and it has packs for Indonesian prose and for commit messages.

## What it will not do

It does not try to make text pass AI detectors, and it does not guess who wrote something. A finding says "this phrase is a known pattern", which a reader can check. Whether a person or a model wrote the text is not the question it answers.

## Precision first

Every rule has fixtures it must flag and near misses it must leave alone. A corpus of plain, edited writing in English, Indonesian and commit messages must produce zero warnings. A missed tell costs less than flagging good writing, so when a rule and the corpus disagree, the rule gets narrower.

## Credits

Rule ideas come from these projects, all MIT or Apache-2.0. The rules here are written from scratch.

- [no-ai-slop](https://github.com/petergyang/no-ai-slop) (MIT): the word list and most English patterns
- [stop-slop](https://github.com/hardikpandya/stop-slop) (MIT)
- [impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0)
- [hallmark](https://github.com/Nutlope/hallmark) (MIT)
- [anti-slop by miqdadbadjuber](https://github.com/miqdadbadjuber/anti-slop) (MIT)
- [unprompted](https://github.com/mocasus/unprompted) (MIT)
- [unslop-anything](https://github.com/erkamyaman/unslop-anything) (MIT)
- [anti-slop by dmmulroy](https://github.com/dmmulroy/anti-slop) (MIT)
- [humanizer-indonesia](https://github.com/adhiprib/humanizer-indonesia) (MIT): the stance on detector evasion

## License

MIT
