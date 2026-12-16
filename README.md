<div align="center">

<h1><img src="assets/wordmark.svg" width="440" alt="killslop-anything"></h1>

Find AI slop in your writing, fix it, and prove the fix with a before and after.

English · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh.md) · [日本語](README.ja.md)

[![ci](https://img.shields.io/github/actions/workflow/status/fajarhide/killslop-anything/ci.yml?branch=main&style=flat-square&label=ci&labelColor=0b1220)](https://github.com/fajarhide/killslop-anything/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/killslop-anything?style=flat-square&color=b6ff3b&labelColor=0b1220&logo=npm&logoColor=white)](https://www.npmjs.com/package/killslop-anything)
[![Node.js](https://img.shields.io/badge/Node.js-18.3%2B-b6ff3b?style=flat-square&labelColor=0b1220&logo=node.js&logoColor=white)](#quick-start)
[![MIT license](https://img.shields.io/badge/license-MIT-b6ff3b?style=flat-square&labelColor=0b1220)](LICENSE)

</div>

<p align="center"><img src="assets/poster.png" width="840" alt="Before: showcase/prose-en/2/before.md at score 100 with its 11 findings highlighted and numbered. After: the rewrite at score 0 with 11 findings fixed. Beside it the killslop-anything wordmark and: Find AI slop, fix it, show the diff. 109 rules for English, Indonesian, Chinese and Japanese prose, commits, PRs, code and web UI. Skips fenced code, inline code and URLs in prose. Proves the fix with a before and after diff and score. npx killslop-anything check README.md"></p>

killslop-anything checks English and Indonesian prose, commit messages and PR bodies for the phrases that make text read as machine-written: `delve`, `it's worth noting`, `stands as a testament`, `Great question!`, em dashes, a closing `In conclusion` paragraph. Since 0.2.0 it also checks the comments and leftovers an AI assistant leaves in source code, in Go, Rust, PHP, JavaScript, TypeScript, shell and Terraform. Since 0.3.0 it checks Chinese prose too, in Simplified and Traditional characters: `值得注意的是`, `首先` `其次` `最后`, a closing `希望这些内容对你有帮助`. Since 0.5.0 it checks Japanese prose for blogs and docs: `近年、〜が注目を集めています`, `重要な役割を果たします`, a closing `いかがでしたか？`. Since 0.6.0 it checks web UI source (CSS, Tailwind classes, HTML, JSX, TSX, Vue, Svelte and Astro) for the stock look of a generated landing page: a purple gradient, gradient text, an announcement pill over the heading, a grid of identical icon cards. Every finding names the line, the rule and the phrase. Rewriting is left to the coding agent you already use, so the tool runs offline, never calls a model and costs nothing.

[Quick start](#quick-start) · [Examples](#before-and-after) · [Commands](#commands) · [Use it in CI](#use-it-in-ci) · [Agent skill](#agent-skill) · [Rules](#rules) · [FAQ](#faq) · [Roadmap](#roadmap) · [Changelog](CHANGELOG.md)

## Quick start

No install needed. Point it at any Markdown or text file:

```sh
npx killslop-anything check draft.md
```

```text
draft.md:1:1 warn prose.en.sycophancy assistant pleasantry "Great question!"
draft.md:1:17 warn prose.en.empty-phrase empty phrase "It's worth noting"
draft.md:1:53 warn prose.en.banned-words stock AI word "utilizes"
draft.md:1:81 info prose.en.in-order-to in order to "in order to"
...
draft.md:3:1 warn prose.en.summary-ending summary ending "Overall,"
draft.md: score 100 (prose-en, 11 findings)
```

The score runs from 0 (clean) to 100. Then fix what you can:

1. `npx killslop-anything fix --write draft.md` applies the safe mechanical fixes (dashes, `utilize`, `in order to`).
2. Ask your coding agent to rewrite the rest with the [skill](#agent-skill): "Unslop draft.md and show me the diff".
3. `npx killslop-anything diff before.md after.md` shows the change and ends with the score drop, for example `score 100 -> 0 (11 findings fixed)`.

Requires Node.js 18.3 or newer. To get the short `killslop` command, run `npm install -g killslop-anything`.

## Before and after

Each pair is a real file in [showcase/](showcase/), and the test suite checks that every "after" scores lower than its "before".

### English prose

<p align="center"><img src="assets/compare-prose.png" width="100%" alt="English prose before and after. Before: score 100 with 11 findings (sycophancy, empty-phrase, banned-words, in-order-to, transition-opener, fake-strong-verb, puffery, summary-ending). After: score 0 with 0 findings, starting directly with concrete numbers and what plugins do. Diff: score 100 -> 0 (11 findings fixed)."></p>

### Commit message

<p align="center"><img src="assets/compare-commit.png" width="100%" alt="Commit message before and after. Before: score 100 with 9 findings (generic-subject, summary-section, restates-diff, filler-adjectives, key-changes, emoji-bullets, empty-section). After: score 0 with 0 findings, stating why the retry change was needed and exact bounds. Diff: score 100 -> 0 (9 findings fixed)."></p>

### Source code

<p align="center"><img src="assets/compare-code.png" width="100%" alt="TypeScript before and after. Before: score 100 with 11 findings (banner, change-narration, swallowed-error, debug-leftover, placeholder, debug-output, emoji-output, assistant-signoff, dash). After: score 0 with 0 findings, the empty catch now rethrows anything but a missing file and the comments are gone or say why. Diff: score 100 -> 0 (11 findings fixed)."></p>

### Web UI

<p align="center"><img src="assets/compare-ui.png" width="100%" alt="Landing page before and after, rendered with killslop shot. Before: a dark page with a purple to pink gradient, gradient headline text, an announcement pill, three arrow buttons, a row of big stats and six identical glass cards with sparkle and rocket icons; ui score 100 with 44 findings, one of them the ui.cluster warn. After: the same copy on a pale harbour-chart blue with navy headings, one yellow primary button and the other actions as plain links, a berth plan of Pontoon A beside the heading, the stats in one plain sentence between two pontoon-brown rules, a berth planning panel, a tide table and four features under brown rules; ui score 0 with 0 findings. Diff: score 100 -> 0 (44 findings fixed)."></p>

The after page follows [showcase/ui/1/DESIGN.md](showcase/ui/1/DESIGN.md), a short design brief for the fictional brand.

<details>
<summary>More examples: Indonesian, Chinese and Japanese prose, PR body, project READMEs, Go and Terraform</summary>

### Indonesian prose

<p align="center"><img src="assets/compare-prose-id.png" width="100%" alt="Indonesian prose before and after. Before: score 100 with 12 findings (emoji-heading, di-era, puffery, mari-kita, em-dash, stock-words, transition-opener, empty-phrase, superficial-analysis, summary-ending, sycophancy). After: score 0 with 0 findings, naming exact jobs, worker count and latency numbers. Diff: score 100 -> 0 (12 findings fixed)."></p>

### Chinese prose

<p align="center"><img src="assets/compare-zh.png" width="100%" alt="Chinese prose before and after. Before: score 100 with 12 findings (emoji-heading, era-opener, inflated-significance, stock-phrase, first-second-last, assistant-leftover). After: score 0 with 0 findings, naming the two slow jobs, three workers and a 40 ms response at 1,000 requests. Diff: score 100 -> 0 (12 findings fixed)."></p>

### Japanese prose

<p align="center"><img src="assets/compare-ja.png" width="100%" alt="Japanese prose before and after. Before: score 78 with 14 findings (emoji-heading, era-opener, inflated-significance, first-second-last, stock-phrase, seo-closer, helpful-closer). After: score 0 with 0 findings, stating the three review rules and the drop from 8 to 3 production bugs a month. Diff: score 78 -> 0 (14 findings fixed)."></p>

### PR body

<p align="center"><img src="assets/compare-pr.png" width="100%" alt="PR description before and after. Before: score 100 with 13 findings (summary-section, restates-diff, filler-adjectives, em-dash, banned-words, hedging, key-changes, emoji-bullets, empty-section). After: score 0 with 0 findings, stating why the change exists, fallback behavior and test results. Diff: score 100 -> 0 (13 findings fixed)."></p>

### Project README (English)

<p align="center"><img src="assets/compare-readme-en.png" width="100%" alt="English project README before and after. Before: score 100 with 11 findings (emoji-heading, empty-phrase, banned-words, throat-clearing, puffery, em-dash, summary-ending). After: score 0 with 0 findings, stating directly what the cache tracks and the measured hit rate. Diff: score 100 -> 0 (11 findings fixed)."></p>

### Project README (Indonesian)

<p align="center"><img src="assets/compare-readme-id.png" width="100%" alt="Indonesian project README before and after. Before: score 100 with 8 findings (emoji-heading, di-era, binary-contrast, stock-words, puffery, em-dash, summary-ending, sycophancy). After: score 0 with 0 findings, stating directly what the cache measures and the hit ratio. Diff: score 100 -> 0 (8 findings fixed)."></p>

### Go and Terraform

[showcase/code/2](showcase/code/2) is a Go function with chat voice, numbered steps and an empty `if err != nil {}`; [showcase/code/3](showcase/code/3) is a Terraform module with descriptions that repeat the variable name. Both drop from score 100 to 0.

</details>

## What it checks

| Pack | Use it for | Rules |
| --- | --- | --- |
| `prose-en` | English docs, READMEs, posts | 20 |
| `prose-id` | Indonesian prose | 17 |
| `prose-zh` | Chinese prose, Simplified and Traditional | 11 |
| `prose-ja` | Japanese blog posts and docs | 14 |
| `commit` | Git commit messages | 13 |
| `pr` | Pull request descriptions | 10 |
| `code` | Comments and leftovers in Go, Rust, PHP, JavaScript, TypeScript, shell and Terraform | 19 |
| `ui` | CSS, Tailwind classes and markup in HTML, JSX, TSX, Vue, Svelte and Astro files | 18 |

The pack is picked for you: git messages get `commit`, UI files (`.css`, `.scss`, `.html`, `.vue`, `.svelte`, `.astro`) get `ui`, `.jsx` and `.tsx` files get both `code` and `ui` with one result for each, other source files get `code` by extension (`.go`, `.rs`, `.php`, `.js`, `.ts`, `.sh`, `.tf` and their variants, or a shell `#!` line), other text gets `prose-en`, `prose-id`, `prose-zh` or `prose-ja` by language. Pass `--pack pr` for a PR body, because it has no git subject line, and `--lang` when you pipe source code on stdin. The full rule list is under [Rules](#rules).

Code blocks, inline code, URLs, link targets and HTML comments are never checked, so a code sample that mentions `utilize` stays as it is. In source files the `code` pack reads comments, and a few rules read code for debug calls, empty `catch` blocks and emoji in printed text. Its autofix only deletes banner and end-marker comments and replaces dashes inside comments, so it never changes what the program does. In `.jsx` and `.tsx` files it fixes nothing and only reports, because the scanner does not read JSX text yet.

## Commands

```sh
killslop check notes.md docs/*.md          # findings and a score from 0 to 100
killslop check --max-score 10 docs/*.md    # exit 1 if a file scores above 10
killslop check --git HEAD                  # check the last commit message
killslop check src/                        # every source and Markdown file under src/
killslop check --files-from changed.txt    # paths from a file, one per line, path:3-7,12 for line ranges
killslop check --format github docs/       # GitHub annotations plus a job summary
gh pr view 12 --json body -q .body | killslop check --pack pr -
killslop fix notes.md                      # print the safe fixes as a diff
killslop fix --write notes.md              # write them to the file
killslop diff before.md after.md           # diff plus the score change
killslop rules --pack prose-id             # list the rules in one pack
killslop shot before.html after.html       # screenshots, a side-by-side image and a contrast check
```

`shot` takes two HTML files or URLs and writes `before.png`, `after.png` and `compare.png` (`--out dir`, `--width 1280`, `--full-page`). It also reports text below WCAG AA contrast as `info`. It needs Playwright, which is not a dependency: `npm i -D playwright && npx playwright install chromium`.

<details>
<summary>Exit codes, JSON output and the score formula</summary>

- **Exit codes**: `0` when clean, `1` when a finding has severity `error` (dashes, for now) or a score exceeds `--max-score`, `2` on bad usage, a missing file, a binary file or invalid UTF-8.
- **JSON**: `--json` (or `--format json`) prints an array of `{ path, pack, score, findings }` objects. Each object also has `older`, the count of findings outside the `--files-from` line ranges (0 without ranges). There is one object per file and pack, so a `.tsx` path appears twice, once for `code` and once for `ui`.
- **Score**: `min(100, round(sum * 1000 / max(50, wordCount)))`, with `error = 10`, `warn = 4`, `info = 1`. The 50-word floor keeps one finding from maxing out a short commit. The `ui` score is 0 unless `ui.cluster` fires, and then it is `min(100, 20 * D)`, where D is the number of distinct `ui` rules in the cluster, so `info` notes on a stock template never raise it.
- **Colors**: `fix` and `diff` use color on a terminal unless `NO_COLOR` is set.

</details>

## Use it in CI

The GitHub Action checks the PR body with the `pr` pack and the lines a pull request adds with the pack each file picks. Findings show as annotations on "Files changed" and as a full report in the job summary. By default it only reports and the step passes. The checkout of the head sha makes line numbers match the PR diff.

```yaml
name: killslop
on:
  pull_request:
    types: [opened, synchronize, reopened, edited]
permissions:
  contents: read
  pull-requests: read
jobs:
  killslop:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - uses: fajarhide/killslop-anything@v0
```

| input | default | meaning |
| --- | --- | --- |
| `pr-body` | `true` | Check the PR body with the `pr` pack. Skipped when the PR author is a bot. |
| `files` | `changed` | `changed` checks the lines the PR adds; `none` skips files. |
| `fail-on` | `none` | `none` never fails on findings. `error` fails on any error-level finding. `score` fails when a score is above `max-score` or any finding is an error. |
| `max-score` | `30` | Used only with `fail-on: score`. |
| `comment` | `false` | Post or update one PR comment with the summary. |
| `version` | (unset) | The npm version to run. Unset means the version in `package.json` at the action's ref. |
| `exclude` | (empty) | Newline-separated globs (`*`, `**`, `?`) of paths to leave out. |

Only lines the PR added are judged. Older findings in a changed file show in the summary as a count and do not count toward `fail-on`. A file whose diff is too large for GitHub to return is skipped and named in the summary.

`comment: true` needs `permissions: pull-requests: write`. On a pull request from a fork the token is read-only, so annotations and the summary still work, the comment is skipped with a notice, and the step passes. Use the `pull_request` event. The action never needs `pull_request_target`.

Other CI systems can run the CLI directly:

```yaml
- run: npx killslop-anything check --max-score 10 README.md docs/*.md
```

This repo runs the action on its own pull requests, and the same check on its README, CHANGELOG and skill files on every push, with the `code` pack on its own source and the `ui` pack on its own UI files.

## Commit hook

```sh
killslop hook install           # warn on a sloppy commit message
killslop hook install --block   # refuse the commit on error-level findings
killslop hook uninstall
```

The hook respects `core.hooksPath` and falls back to `npx --yes killslop-anything` when `killslop` is not installed. It will not overwrite a hook it did not write unless you pass `--force`, and then it keeps the old one as `commit-msg.killslop-backup`, which `hook uninstall` puts back.

## Agent skill

The CLI finds the problems. Your coding agent rewrites them, guided by a recipe per pack.

- **Any agent with skills**: `npx skills add fajarhide/killslop-anything`.
- **Claude Code**: or copy [skill/killslop](skill/killslop/SKILL.md) into `~/.claude/skills/`.
- **Codex, Cursor and other agents**: they read [AGENTS.md](AGENTS.md).

Then ask in plain words:

```text
Unslop README.md and show me the diff
Clean up my last commit message without rewriting git history
Remove the AI slop from the comments in src/ and keep the code as it is
Check the body of PR #12 with --pack pr and tighten what it flags
```

The agent runs `check`, rewrites only the flagged spans (code, URLs and quotes stay byte for byte), runs `check` again until no errors are left, and shows the diff with the score change. For a commit it prints the new message and leaves the amend to you.

## How it works

<p align="center"><img src="assets/how-it-works.svg" width="900" alt="How killslop-anything works. Input text or git message goes through four steps: 1 Mask blanks out fenced code, inline code, URLs and HTML comments. 2 Check picks the packs for the input (a .tsx file gets code and ui) and scores 0 to 100 per 1,000 words. 3 Fix applies safe mechanical replacements or your agent rewrites only flagged spans using the pack recipe. Output renders a unified diff and score change."></p>

1. **Mask**: code, URLs, link targets and HTML comments are blanked in place, so line and column numbers stay right.
2. **Pick the packs**: `--pack` wins, git messages get `commit`, UI files get `ui`, `.jsx` and `.tsx` get `code` and `ui`, other source files get `code` by extension, other text gets `prose-en`, `prose-id`, `prose-zh` or `prose-ja` from the language detector.
3. **Check and score**: each rule reports exact spans as `error`, `warn` or `info`, and the file gets a score per 1,000 words.
4. **Fix or rewrite**: `fix` applies safe replacements; your agent handles phrasing and structure, then `diff` confirms the drop.

## Rules

There are 109 unique rules: 47 from release 1, 19 in the `code` pack, 11 in `prose-zh`, 14 in `prose-ja` and 18 in `ui`. `commit` borrows three shared rules from `prose-en`, and `pr` is `commit` without the three subject-line rules.

<details>
<summary>All 109 rules by pack</summary>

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

#### `prose-zh` (11 rules)

Density rules fire only when a file has at least 3 matches and the rate reaches the number shown per 1,000 words. Chinese words are counted with `Intl.Segmenter`.

| Rule ID | Severity | Autofix | Checks |
| --- | --- | --- | --- |
| `prose.zh.assistant-leftover` | `warn` | partial | Chat replies left in the text: `当然可以！`, `你说得对`, `作为一个AI模型`; the fix deletes a closing `希望这些内容对你有帮助` sentence |
| `prose.zh.citation-artifact` | `warn` | yes | `?utm_source=chatgpt.com` in links and `turn0search0` citation tokens from a pasted chatbot answer |
| `prose.zh.emoji-heading` | `warn` | no | Decorative emoji inside Markdown headings |
| `prose.zh.era-opener` | `info` | no | Paragraph opening `在当今这个数字化时代`, `在科技飞速发展的今天` |
| `prose.zh.first-second-last` | `info` | no | `首先`, `其次`, `最后` scaffold in one paragraph |
| `prose.zh.not-but` | `info` | no | `不是X，而是Y`, `不只是X，更是Y`, `与其说X，不如说Y` (density, 4) |
| `prose.zh.stock-phrase` | `info` | no | `值得注意的是`, `综上所述`, `总的来说`, `不难看出` (density, 4) |
| `prose.zh.inflated-significance` | `info` | no | `至关重要`, `具有重要意义`, `发挥关键作用`, `重塑`, `开启新篇章` (density, 1.5) |
| `prose.zh.connector-opener` | `info` | no | 3 or more paragraphs, and at least 40% of them, open with `此外`, `然而`, `因此`, `与此同时` |
| `prose.zh.dash-density` | `info` | no | Dashes as a rhythm habit; a run of U+2014 counts once (density, 10.5) |
| `prose.zh.bold-label` | `info` | no | Lines that open with a bold label and a colon, such as `**更快的同步：**` (density, 4) |

`prose-zh` has no dash `error`, because a double dash is standard Chinese punctuation. The rules were tuned on a clean corpus and still wait for a native reviewer.

#### `prose-ja` (14 rules)

Density rules fire only when a file has at least 3 matches and at least 4 per 1,000 words, both required. Japanese words are counted with `Intl.Segmenter`.

| Rule ID | Severity | Autofix | Checks |
| --- | --- | --- | --- |
| `prose.ja.assistant-leftover` | `warn` | no | Chat replies left in the text: `もちろんです！` at a line start, `素晴らしい質問ですね`, `AI言語モデルとして`, `私の知識は…時点` |
| `prose.ja.citation-artifact` | `warn` | yes | `?utm_source=chatgpt.com` in links and `turn0search0` citation tokens from a pasted chatbot answer |
| `prose.ja.emoji-heading` | `warn` | no | Decorative emoji inside Markdown headings |
| `prose.ja.helpful-closer` | `info` | no | A paragraph that ends with `参考になれば幸いです`, `お役に立てれば幸いです` or `ご不明な点があれば…` |
| `prose.ja.seo-closer` | `info` | no | Paragraph opening `いかがでしたか？` |
| `prose.ja.era-opener` | `info` | no | Paragraph opening `現代社会において`, `近年…が注目を集めています` |
| `prose.ja.first-second-last` | `info` | no | `まず`, `次に`, `最後に` scaffold in one paragraph |
| `prose.ja.stock-phrase` | `info` | no | `と言えるでしょう`, `と言えます`, `重要なのは`, `注目すべきは`, `することが大切です`, `結論として`, `総じて` (density) |
| `prose.ja.inflated-significance` | `info` | no | `重要な役割を果たす`, `欠かせない存在`, `大きな可能性を秘めている`, `不可欠です` (density) |
| `prose.ja.not-but` | `info` | no | `単なるXではなくY`, `XではなくYこそ`, `というよりも` (density) |
| `prose.ja.connector-opener` | `info` | no | 3 or more paragraphs, and at least 40% of them, open with `さらに`, `加えて`, `一方で`, `そのため`, `結論として`, `総じて`, `また、` |
| `prose.ja.ending-repeat` | `info` | no | 4 or more sentences in a row in one paragraph with the same last 5 characters, such as `しています。` |
| `prose.ja.dash-density` | `info` | no | Dashes as a rhythm habit; a run such as `――` counts once (density) |
| `prose.ja.bold-label` | `info` | no | Lines that open with a bold label and a colon, such as `**場所：**` (density) |

`prose-ja` has no dash `error`, because `――` is standard Japanese punctuation, and `いかがでしたか` is only `info`, because Japanese blogs used it long before AI. The rules were tuned on a clean corpus and still wait for a native reviewer.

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

#### `code` (19 rules)

| Rule ID | Severity | Autofix | Checks |
| --- | --- | --- | --- |
| `code.placeholder` | `error` | no | Unwritten code: `// ... rest of code`, `// existing code here`, `// your code here` |
| `code.todo-macro` | `warn` | no | Rust `todo!()` outside test code |
| `code.assistant-signoff` | `warn` | no | Chat replies in a comment: `Hope this helps`, `let me know if`, `as you can see` |
| `code.restating-comment` | `warn` | no | A comment that repeats the next line, such as `// increment counter` over `counter++` |
| `code.dash` | `warn` | yes | Em or en dash in a comment |
| `code.debug-leftover` | `warn` | no | `debugger`, `console.debug`, `console.log("here")`, `dbg!`, `var_dump`, `dd(`, `spew.Dump` |
| `code.emoji-output` | `warn` | no | Emoji in printed text: `echo "✅ Done!"` |
| `code.tf-restating-description` | `warn` | no | Terraform `description = "The instance type"` on `instance_type` |
| `code.change-narration` | `info` | no | The story of the edit: `// Added retry to handle timeout`, `// Updated as requested` |
| `code.assistant-voice` | `info` | no | `Let's`, `Note that`, `This function is responsible for`, `robust`, `seamless`, `leverage` |
| `code.swallowed-error` | `info` | no | Empty `catch (e) {}`, `Err(_) => {}`, `if err != nil {}` with no comment inside |
| `code.debug-output` | `info` | no | Output that may be debugging: bare `console.log`, Go `fmt.Print*("DEBUG`, `set -x` |
| `code.banner` | `info` | yes | Separator banners: `// ===== Helpers =====` |
| `code.end-marker` | `info` | yes | `// end if`, `} // end for` |
| `code.empty-label` | `info` | no | `// Main logic`, `# Helper functions`, `// Variables` |
| `code.step-narration` | `info` | no | `// Step 1: ...`, `// Step 2: ...` |
| `code.vague-todo` | `info` | no | `// TODO: improve this`, `# FIXME later` |
| `code.emoji-comment` | `info` | no | Emoji in a comment |
| `code.ts-escape-hatch` | `info` | no | `@ts-ignore`, `@ts-nocheck`, `as any` |

`change-narration`, `assistant-voice` and `swallowed-error` are `info` because careful human code uses the same shapes ("Note that", a deliberate empty `catch`). They show up in the report and do not fail a build on their own.

#### `ui` (18 rules)

Each pattern on its own is `info`, because stock templates such as Bootstrap, Flowbite and shadcn/ui use some of them as shipped. `ui.cluster` is the one `warn`: it fires when a file has at least 4 distinct `ui` rules and one of them is strong (purple gradient, gradient text, zero-offset glow, cream and terracotta, middle-dot meta, spaced-dash label). No `ui` rule has an autofix.

| Rule ID | Severity | Checks |
| --- | --- | --- |
| `ui.cluster` | `warn` | 4 or more distinct `ui` patterns in one file, at least one strong |
| `ui.purple-gradient` | `info` | Gradient from purple, violet or indigo to pink, blue or cyan (`from-purple-600 to-pink-500`, `linear-gradient`) |
| `ui.gradient-text` | `info` | Text clipped to a gradient (`bg-clip-text text-transparent`) |
| `ui.glow-shadow` | `info` | Saturated shadow with no offset, or a coloured shadow class such as `shadow-purple-500/50` |
| `ui.cream-terracotta` | `info` | Cream background with a terracotta or clay accent |
| `ui.middle-dot-meta` | `info` | Three or more items joined with spaced middle dots |
| `ui.spaced-dash-label` | `info` | Caps label followed by a spaced em or en dash |
| `ui.emoji-icons` | `info` | Emoji as the icon of a heading, list item, nav link or button |
| `ui.placeholder-people` | `info` | `John Doe`, `Jane Doe`, `+1 (555)` outside stories, fixtures and tests |
| `ui.glass-stack` | `info` | Three or more blurred, see-through panels in one file |
| `ui.eyebrow-caps` | `info` | Small uppercase tracked label right before a heading |
| `ui.hero-pill` | `info` | Rounded bordered pill right before the `h1` |
| `ui.arrow-buttons` | `info` | Three or more buttons or links that end in an arrow |
| `ui.icon-card-grid` | `info` | Grid of 3 or 6 cards with the same classes, each with an icon |
| `ui.uniform-card-kit` | `info` | Three or more sibling cards with the same large radius and shadow |
| `ui.stat-banner` | `info` | Row of 3 or 4 big numbers with short labels (`99.9%`, `10K+`) |
| `ui.fake-terminal` | `info` | Red, yellow and green dots faking a window frame |
| `ui.sparkle-icons` | `info` | Three or more of `Sparkles`, `Zap`, `Rocket`, `Bot`, `Wand2` as feature icons |

</details>

## Accuracy

Flagging good writing is worse than missing a tell, so when a rule and real writing disagree, the rule gets narrower. The test suite enforces it:

| Check | Coverage | Bar |
| --- | --- | --- |
| Rule fixtures | 109 rules, 427 fixture files (`58` EN, `52` ID, `53` ZH, `62` JA, `25` commit, `110` code, `67` UI) | Every rule flags its `flag*` samples and leaves its `clean*` near misses alone |
| Clean corpus | 40 human-written samples (`10` EN, `10` ID, `20` commits), 51 Chinese texts (`23` official, `20` docs, `8` literature), 35 Japanese texts (`27` docs and Wikipedia, `8` essays and laws) and 74 source files from 15 open-source projects, all from before 2022 | Zero `error` or `warn` findings; zero findings of any level for Chinese and Japanese |
| UI corpus | 43 human-made UI files from 7 projects, all from before 2021-06-29, and 27 stock template files (Bootstrap, Start Bootstrap, Flowbite, Tailwind Labs, shadcn/ui) | Zero `warn` or `error` from `ui` and a ui score of 0; `info` notes are allowed and counted |
| Showcase | 15 before and after pairs | Every "after" scores lower, with zero `error` findings |

Before 0.2.0 the `code` pack also ran over 27,540 files in 21 large open-source projects (three per language, at tags from before 2022). It reported zero `error` findings in all seven languages.

## FAQ

- **Does this help text pass AI detectors?** No, and it will not. The rules flag habits that make writing vague, which a reader can check line by line. It does not guess who wrote something.
- **Does it send my text anywhere?** No. `check`, `fix`, `diff` and the hook run locally and offline.
- **Will `fix` touch my code blocks or URLs?** No. They are masked before any rule or fix runs.
- **Will `fix` change my source code?** No. In source files it only deletes banner and end-marker comments and replaces dashes inside comments, and in `.jsx` and `.tsx` files it changes nothing. Everything else goes to your agent through the recipe.
- **Why did `--pack commit` flag the first line of my PR description?** `commit` treats line 1 as a git subject line. Use `--pack pr` for PR bodies.
- **The language guess is wrong on a short draft.** Pass `--pack prose-en`, `--pack prose-id`, `--pack prose-zh` or `--pack prose-ja`. A mixed-language draft runs one prose pack, never both.
- **Will the `ui` pack fail my build on a Bootstrap or shadcn/ui page?** No. A stock template used as shipped gets at most `info` notes and a ui score of 0. Only a file that stacks several patterns gets the `ui.cluster` warn.
- **How do I update?** `npx killslop-anything@latest check ...` or `npm update -g killslop-anything`.

## Roadmap

"Anything" means ten areas. Release 1 covers the first three, 0.2.0 adds code, 0.3.0 adds Chinese prose, 0.4.0 adds the GitHub Action, 0.5.0 adds Japanese prose and 0.6.0 adds web UI; the rest are planned, in this order:

| Area | Status |
| --- | --- |
| English prose, Indonesian prose, commit messages and PR bodies | release 1, available now |
| Code | release 2, available now in 0.2.0 |
| Chinese prose (`prose-zh`) | available now in 0.3.0; rules wait for a native reviewer |
| GitHub Action | available now in 0.4.0 |
| Japanese prose (`prose-ja`) | available now in 0.5.0; rules wait for a native reviewer |
| Web UI (`ui`) | available now in 0.6.0 |
| Docs and diagrams | release 3 |
| Model leaderboard and a web demo | release 4 |
| Browser extension, motion and video | release 5 |

What each release adds, and why the other areas are not out yet, is in [ROADMAP.md](ROADMAP.md).

## Similar projects

[kill-ai-slop](https://github.com/yetone/kill-ai-slop) and [unslop-anything](https://github.com/erkamyaman/unslop-anything) focus on UI and product copy, and skills such as [stop-slop](https://github.com/hardikpandya/stop-slop) and [no-ai-slop](https://github.com/petergyang/no-ai-slop) are prompts an agent follows. killslop-anything is a CLI with tested deterministic rules, a score and a before and after across ten planned areas, with packs for Indonesian prose, commit messages and PR bodies from release 1.

## Credits

Rule ideas come from these projects. The rules here are written from scratch.

- [no-ai-slop](https://github.com/petergyang/no-ai-slop) (MIT): the word list and most English patterns
- [stop-slop](https://github.com/hardikpandya/stop-slop) (MIT)
- [impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0)
- [hallmark](https://github.com/Nutlope/hallmark) (MIT)
- [anti-slop by miqdadbadjuber](https://github.com/miqdadbadjuber/anti-slop) (MIT)
- [unprompted](https://github.com/mocasus/unprompted) (MIT)
- [unslop-anything](https://github.com/erkamyaman/unslop-anything) (MIT)
- [anti-slop by dmmulroy](https://github.com/dmmulroy/anti-slop) (MIT)
- [humanizer-indonesia](https://github.com/adhiprib/humanizer-indonesia) (MIT): the stance on detector evasion
- [desloppify](https://github.com/peteromallet/desloppify) (custom license): ideas only for the code pack, no code or phrase lists copied
- [Wikipedia:AI生成文的特徵](https://zh.wikipedia.org/wiki/Wikipedia:AI生成文的特徵) (CC BY-SA): ideas only for the `prose-zh` pack
- [humanizer-zh by ninggui](https://github.com/ninggui/humanizer-zh) and [humanizer-zh by deedeekong07-alt](https://github.com/deedeekong07-alt/humanizer-zh) (MIT): ideas only for the `prose-zh` pack
- [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) (CC BY-SA): ideas only for the chat leftovers and citation artifacts in `prose-ja`

## License

MIT: [LICENSE](LICENSE)
