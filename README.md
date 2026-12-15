<div align="center">

# killslop-anything

Find AI slop, fix it, and see the before and after.

<code>npx killslop-anything check README.md</code>

English · [Bahasa Indonesia](README.id.md)

[What it covers](#what-it-covers) · [Before and after](#before-and-after) · [How it works](#how-it-works) · [Install](#install) · [Commands](#commands) · [Rules](#rules) · [Agent skill](#agent-skill) · [Measured](#measured) · [Limits](#limits) · [FAQ](#faq) · [Changelog](CHANGELOG.md)

[![ci](https://img.shields.io/github/actions/workflow/status/fajarhide/killslop-anything/ci.yml?branch=main&style=flat-square&label=ci)](https://github.com/fajarhide/killslop-anything/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/killslop-anything?style=flat-square&color=f5a623&logo=npm&logoColor=white)](https://www.npmjs.com/package/killslop-anything)
[![Node.js](https://img.shields.io/badge/Node.js-18.3%2B-339933?style=flat-square&logo=node.js&logoColor=white)](#install)
[![MIT license](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

</div>

---

The rules are deterministic. They run offline, in CI or in a git hook, and every finding names a line and a rule you can look up. Rewriting the flagged text is left to the coding agent you already use (Claude Code, Codex, Cursor) through the skill in this repo, so the tool itself never calls a model and costs nothing to run.

<p align="center"><img src="assets/poster.png" width="840" alt="Before: draft.md at score 100 with highlighted filler phrases. After: clean direct prose at score 0 with 11 findings fixed. Beside it: Find AI slop, fix it, show the diff. 47 rules across English, Indonesian, commits and PRs. Skips fenced code, inline code, URLs and comments. Proves the fix with a before/after diff and score. npx killslop-anything check README.md"></p>

## What it covers

"Anything" means ten areas. Release 1 ships the first three across four packs (`prose-en`, `prose-id`, `commit`, `pr`) with the CLI, `commit-msg` hook and agent skill; the core already defines the location types the others need.

| Area | Entry points | Status |
| --- | --- | --- |
| English prose | `prose-en` (20 rules), CLI, skill | release 1 |
| Indonesian prose | `prose-id` (17 rules), CLI, skill | release 1 |
| Commit messages and PR bodies | `commit` (13 rules), `pr` (10 rules), `commit-msg` hook, skill | release 1 |
| Web UI | source and rendered page diff | planned, release 2 |
| Code | AST rules and code diff | planned, release 2 |
| Docs | Markdown structure rules, GitHub Action | planned, release 3 |
| Diagrams | Mermaid and diagram diff | planned, release 3 |
| Models | slop leaderboard across fixed prompts | planned, release 4 |
| Web pages being read | browser extension, web demo | planned, release 4 to 5 |
| Motion and video | timeline rules, clip diff | planned, release 5 |

What each planned release adds is in [ROADMAP.md](ROADMAP.md).

## Before and after

Each pair below comes from [showcase/](showcase/prose-en/2/before.md). `killslop check` points at exact lines and rules; `killslop diff` prints the patch and score change.

### Project README (English)

<p align="center"><img src="assets/compare-readme-en.png" width="100%" alt="English project README before and after. Before: score 100 with 11 findings (emoji-heading, empty-phrase, banned-words, throat-clearing, puffery, em-dash, summary-ending). After: score 0 with 0 findings, stating directly what the cache tracks and the measured hit rate."></p>

### Project README (Indonesian)

<p align="center"><img src="assets/compare-readme-id.png" width="100%" alt="Indonesian project README before and after. Before: score 100 with 10 findings (emoji-heading, di-era, binary-contrast, stock-words, mari-kita, puffery, em-dash, summary-ending, sycophancy). After: score 0 with 0 findings, stating directly what the cache measures and the hit ratio."></p>

### English prose

<p align="center"><img src="assets/compare-prose.png" width="100%" alt="English prose before and after. Before: score 100 with 11 findings (sycophancy, empty-phrase, banned-words, in-order-to, transition-opener, puffery, summary-ending). After: score 0 with 0 findings, starting directly with concrete numbers and what plugins do."></p>

### Indonesian prose

<p align="center"><img src="assets/compare-prose-id.png" width="100%" alt="Indonesian prose before and after. Before: score 100 with 13 findings (emoji-heading, di-era, puffery, mari-kita, em-dash, stock-words, transition-opener, empty-phrase, superficial-analysis, summary-ending, sycophancy). After: score 0 with 0 findings, naming exact jobs, worker count and latency numbers."></p>

### Commit message

<p align="center"><img src="assets/compare-commit.png" width="100%" alt="Commit message before and after. Before: score 100 with 9 findings (generic-subject, summary-section, restates-diff, key-changes, emoji-bullets, filler-adjectives, empty-section). After: score 0 with 0 findings, stating why the retry change was needed and exact bounds."></p>

### PR body

<p align="center"><img src="assets/compare-pr.png" width="100%" alt="PR description before and after. Before: score 100 with 13 findings (summary-section, restates-diff, em-dash, banned-words, hedging, key-changes, emoji-bullets, filler-adjectives, empty-section). After: score 0 with 0 findings, stating why the change exists, fallback behavior and test results."></p>

## How it works

<p align="center"><img src="assets/how-it-works.svg" width="900" alt="How killslop-anything works. Input text or git message goes through four steps: 1 Mask blanks out fenced code, inline code, URLs and HTML comments. 2 Check picks one pack (prose-en, prose-id, commit or pr) and scores 0 to 100 per 1,000 words. 3 Fix applies safe mechanical replacements or your agent rewrites only flagged spans using the pack recipe. Output renders a unified diff and score change."></p>

1. **Mask**: Fenced and indented code blocks, inline code, URLs, Markdown link/image targets, reference definitions and HTML comments are blanked in place so offsets stay aligned and code is never flagged.
2. **Pick one pack**: `--pack` wins; `--git <ref>` and `COMMIT_EDITMSG` pick `commit`; other text picks `prose-en` or `prose-id` from the language detector. An input never runs two prose packs at once.
3. **Check and score**: Rules report exact line and column spans (`error`, `warn` or `info`) and a score from `0` to `100` normalised per 1,000 words.
4. **Fix or rewrite**: `killslop fix` applies safe mechanical replacements (dashes, `utilize`, `facilitate`, `in order to`). Your coding agent handles phrasing and structure using the pack's recipe, then runs `killslop diff` to confirm the drop.

## Install

Run directly with `npx`:

```sh
npx killslop-anything check README.md
```

Or install it once and use the short `killslop` command:

```sh
npm install -g killslop-anything
killslop check README.md
```

Requires Node.js 18.3 or newer.

## Commands

```sh
killslop check notes.md docs/*.md          # findings and a score from 0 to 100
killslop check --max-score 10 docs/*.md    # fail CI if score exceeds 10
killslop check --git HEAD                  # check the last commit message
gh pr view 12 --json body -q .body | killslop check --pack pr -
killslop fix notes.md                      # safe mechanical fixes, printed as a diff
killslop fix --write notes.md              # same, written to the file
killslop diff before.md after.md           # before and after with the score change
killslop rules                             # list every rule across all packs
killslop rules --pack prose-id             # list every rule in one pack
```

<details>
<summary>Pack selection, exit codes, score formula and masking</summary>

- **Pack selection**: Each input gets one pack (`prose-en`, `prose-id`, `commit` or `pr`). Use `--pack pr` for PR bodies, which do not have a git subject line.
- **Exit codes**: `check` exits `0` when clean, `1` when any finding has severity `error` (dashes, for now) or when the score exceeds `--max-score N`, and `2` on bad usage, missing files, binary files or invalid UTF-8.
- **JSON mode**: `--json` prints an array of `{ path, pack, score, findings }` objects for scripts and CI.
- **Score**: `min(100, round(sum * 1000 / max(50, wordCount)))`, weighted `error = 10`, `warn = 4`, `info = 1`. The 50-word floor keeps short commits from exploding on a single finding.
- **Colors**: `fix` and `diff` colorize output on a TTY unless `NO_COLOR` is set.

</details>

## Commit hook

```sh
killslop hook install           # warns on a sloppy commit message
killslop hook install --block   # refuses the commit on error-level findings
killslop hook uninstall
```

`hook install` writes a `commit-msg` hook (respecting `core.hooksPath`) that runs `killslop check --pack commit "$1"`, falling back to `npx --yes killslop-anything` when `killslop` is not on `PATH`. It refuses to overwrite a hook it did not write unless you pass `--force`, and `hook uninstall` leaves foreign hooks untouched.

## Agent skill

Copy [skill/killslop](skill/killslop/SKILL.md) into `~/.claude/skills/` for Claude Code. Codex and Cursor read [AGENTS.md](AGENTS.md).

Ask your agent in plain words:

```text
Unslop README.md and show me the diff
Clean up my last commit message without rewriting git history
Check PR #12 body with --pack pr and tighten what it flags
```

The skill follows five steps:

1. Run `npx killslop-anything check --json <file>` (or `--pack pr -` / `--git HEAD`).
2. Rewrite only the flagged spans using that pack's recipe, keeping meaning, voice, code, inline code, URLs and quotes intact.
3. Re-run `check` until zero `error` findings remain.
4. Print `npx killslop-anything diff <before> <after>` with the score change.
5. For commits, print the improved message and let you amend it.

## Rules

Release 1 ships 47 unique rules across four packs (`commit` borrows three shared rules from `prose-en`; `pr` is `commit` without the three subject-line rules).

| Pack | Rules | Autofix | Notes |
| --- | --- | --- | --- |
| `prose-en` | 20 | 5 rules | English prose (`2 error`, `12 warn`, `6 info`) |
| `prose-id` | 17 | 2 rules | Indonesian prose (`2 error`, `9 warn`, `6 info`) |
| `commit` | 13 | 3 shared | 10 commit rules + shared `em-dash`, `en-dash`, `banned-words` |
| `pr` | 10 | 3 shared | Same as `commit` minus `subject-length`, `subject-period`, `generic-subject` |

<details>
<summary>All 47 rules by pack</summary>

#### `prose-en` (20 rules)

| Rule ID | Severity | Autofix | Checks |
| --- | --- | --- | --- |
| `prose.en.em-dash` | `error` | yes | Em dashes used as a rhythm crutch |
| `prose.en.en-dash` | `error` | yes | En dashes in running text |
| `prose.en.banned-words` | `warn` | partial | Stock AI words (`delve`, `leverage`, `utilize`, `facilitate`, `robust`, `meticulous`, ...) |
| `prose.en.binary-contrast` | `warn` | no | `not X, but Y` / `not just X, it's Y` framing |
| `prose.en.throat-clearing` | `warn` | no | `Here's the thing`, `Let me be clear`, `The truth is` |
| `prose.en.faux-insight` | `warn` | no | `what most people miss`, `nobody tells you` |
| `prose.en.empty-phrase` | `warn` | no | `it's worth noting`, `in today's landscape`, `let's dive in` |
| `prose.en.in-order-to` | `info` | yes | `in order to` instead of `to` |
| `prose.en.superficial-ing` | `warn` | no | Trailing `, highlighting/underscoring/showcasing ...` |
| `prose.en.puffery` | `warn` | no | `stands as a testament`, `plays a crucial role`, `pivotal milestone` |
| `prose.en.weasel` | `info` | no | Unsourced `experts agree`, `studies show`, `research shows` |
| `prose.en.summary-ending` | `warn` | no | Trailing `In conclusion`, `Overall,`, `In summary` paragraph |
| `prose.en.colon-reveal` | `info` | no | `The key takeaway: ...` / `The real part: ...` |
| `prose.en.rhetorical-setup` | `warn` | no | `What if I told you`, `Think about it:`, `Let that sink in` |
| `prose.en.negative-listing` | `warn` | no | `Not a X. Not a Y.` build-ups |
| `prose.en.sycophancy` | `warn` | no | `Great question!`, `Certainly!`, `I hope this helps` |
| `prose.en.emoji-heading` | `warn` | no | Decorative emoji inside Markdown headings |
| `prose.en.bold-sprinkle` | `info` | no | More than two bold spans in a non-list paragraph |
| `prose.en.fake-strong-verb` | `info` | no | `serves as a` / `stands as a` instead of `is` |
| `prose.en.transition-opener` | `info` | no | Sentence-starting `Additionally,`, `Furthermore,`, `Moreover,` |

#### `prose-id` (17 rules)

| Rule ID | Severity | Autofix | Checks |
| --- | --- | --- | --- |
| `prose.id.em-dash` | `error` | yes | Em dashes in Indonesian prose |
| `prose.id.en-dash` | `error` | yes | En dashes in Indonesian prose |
| `prose.id.sycophancy` | `warn` | no | `Tentu saja!`, `Pertanyaan yang bagus`, `Semoga bermanfaat!`, `Semoga membantu ya` |
| `prose.id.mari-kita` | `warn` | no | `Mari kita selami/jelajahi/telusuri/kupas` |
| `prose.id.di-era` | `warn` | no | `di era digital/modern/saat ini`, `di dunia yang terus berkembang` |
| `prose.id.binary-contrast` | `info` | no | `bukan hanya X(,) melainkan Y` / `ini bukan soal X, melainkan Y` |
| `prose.id.empty-phrase` | `warn` | no | `perlu dicatat bahwa`, `penting untuk diingat`, `tidak dapat dipungkiri` |
| `prose.id.summary-ending` | `warn` | no | Trailing `Pada akhirnya,`, `Kesimpulannya,`, `Singkatnya,` paragraph |
| `prose.id.puffery` | `warn` | no | `memainkan peran penting`, `menjadi bukti nyata`, `tonggak penting` |
| `prose.id.stock-words` | `warn` | no | `krusial`, `esensial`, `holistik`, `transformatif`, `lanskap` |
| `prose.id.superficial-analysis` | `warn` | no | `Hal ini menunjukkan/mencerminkan/menegaskan bahwa` |
| `prose.id.weasel` | `info` | no | `para ahli sepakat` or `studi menunjukkan` without a year nearby |
| `prose.id.transition-opener` | `info` | no | Sentence-starting `Selain itu,`, `Lebih lanjut,`, `Tidak hanya itu,`, `Tak hanya itu,`; paragraph-starting `Dengan demikian,`, `Oleh karena itu,` |
| `prose.id.filler` | `info` | no | `dalam hal ini`, `terkait dengan hal tersebut`, `Adapun` |
| `prose.id.listicle-opener` | `info` | no | `Berikut adalah beberapa/daftar` |
| `prose.id.promo-words` | `info` | no | `menghadirkan`, `hadir untuk`, `kian`, `ekosistem`, `sinergi`, `optimal`, `memanfaatkan`, `mulus` |
| `prose.id.emoji-heading` | `warn` | no | Decorative emoji inside Markdown headings |

#### `commit` (13 rules) and `pr` (10 rules)

| Rule ID | Severity | In `pr` | Checks |
| --- | --- | --- | --- |
| `prose.en.em-dash` | `error` | yes | Em dashes in commit messages or PR bodies (autofix) |
| `prose.en.en-dash` | `error` | yes | En dashes in commit messages or PR bodies (autofix) |
| `prose.en.banned-words` | `warn` | yes | Stock AI words (`utilize`, `leverage`, `robust`, ...) |
| `commit.subject-length` | `warn` | no | Subject line over 72 characters |
| `commit.subject-period` | `info` | no | Subject line ending with a period |
| `commit.generic-subject` | `warn` | no | Vague subjects (`Update`, `fix bug`, `WIP`, `refactor`) |
| `commit.restates-diff` | `warn` | yes | `This commit/PR adds/updates/introduces ...` |
| `commit.summary-section` | `warn` | yes | `## Summary` paired with `## Changes`, or `In summary` |
| `commit.key-changes` | `warn` | yes | `## Key Changes` / `Key improvements:` headings |
| `commit.emoji-bullets` | `warn` | yes | List items starting with template emoji |
| `commit.filler-adjectives` | `warn` | yes | `comprehensive`, `seamless`, `seamlessly`, `enhanced` |
| `commit.hedging` | `info` | yes | `should hopefully`, `might potentially`, `could possibly` |
| `commit.empty-section` | `warn` | yes | Headings whose body is empty, `None`, `N/A` or `-` |

</details>

## Precision first

Every rule has fixtures it must flag and near misses it must leave alone. A corpus of plain, edited writing in English, Indonesian and commit messages must produce zero warnings. A missed tell costs less than flagging good writing, so when a rule and the corpus disagree, the rule gets narrower.

## Measured

Checked in the test suite (`test/packs/fixtures.test.ts`, `test/corpus.test.ts`, `test/showcase.test.ts`):

| Check | Coverage | Bar |
| --- | --- | --- |
| Rule fixtures | 47 unique rules across 133 fixture files (`56` EN, `52` ID, `25` commit) | Every rule flags its `flag*` files, applies `.fixed` exact diffs, and leaves `clean*` files untouched |
| Clean human corpus | 40 samples (`10` English, `10` Indonesian, `20` commit messages) | `0` `error` or `warn` findings across the entire corpus |
| Showcase pairs | 7 pairs (`2` EN prose, `2` ID prose, `2` commit, `1` PR body) | `after` scores lower than `before` with `0` `error` findings |
| Repo self-check in CI | `README.md`, `README.id.md`, `CHANGELOG.md`, `AGENTS.md`, `skill/killslop/SKILL.md` | Must pass `killslop check` (exit 0) and `check-dashes.ts` on every push |

## Limits

- It does not try to make text pass AI detectors, and it does not guess who wrote something. A finding says "this phrase is a known pattern", which a reader can check.
- `fix` only applies mechanical replacements (em dashes, en dashes, `utilize`, `facilitate`, `in order to`). Tone, structure and filler paragraphs are rewritten by your agent through the skill.
- Language auto-detection assumes English unless enough Indonesian markers appear in the unmasked text; mixed-language drafts run one prose pack, never both. Use `--pack prose-id` or `--pack prose-en` when a short draft picks the wrong one.
- Only release 1 areas (English prose, Indonesian prose, commit messages and PR bodies) are implemented today. Web UI, code, docs, diagrams, web demo, model leaderboard, browser extension and motion/video are planned in releases 2 to 5.

## FAQ

- **Does this help text pass AI detectors?** No. We do not measure or optimize against detector scores. The rules flag specific verbal tics and template habits that make writing vague.
- **Will `fix` touch my code blocks, inline code or URLs?** No. Masking blanks out fenced/indented code, inline code, URLs, Markdown link/image targets, reference definitions and HTML comments before any rule or autofix runs.
- **Does it call an LLM or send my text anywhere?** No. `check`, `fix`, `diff` and `hook` run locally and offline. Rewriting happens only when you ask your own coding agent to apply the skill.
- **Why did `--pack commit` flag the first line of my PR description?** Because `commit` treats line 1 as a 72-character git subject line. Use `--pack pr` for PR bodies.
- **How do I update?** Run `npx killslop-anything@latest check ...` or `npm update -g killslop-anything`.

## How this differs from similar projects

[kill-ai-slop](https://github.com/yetone/kill-ai-slop) and [unslop-anything](https://github.com/erkamyaman/unslop-anything) focus on UI and product copy, and skills such as [stop-slop](https://github.com/hardikpandya/stop-slop) and [no-ai-slop](https://github.com/petergyang/no-ai-slop) are prompts an agent follows. killslop-anything is a CLI with tested deterministic rules, a score and a before and after across ten planned areas, with packs for Indonesian prose, commit messages and PR bodies from release 1.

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

<hr>

<p align="center"><em>Precision beats recall.</em></p>

<hr>

## License

MIT: [LICENSE](LICENSE)
