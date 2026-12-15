# killslop-anything: design

Date: 2026-12-15. Status: approved by the owner on 2026-12-15.

## Intent

killslop-anything is an open source tool that takes something with AI slop in it and returns a better version, shown as a before and after. "Anything" is literal: prose in English and Indonesian, commit messages and PR bodies, UI, code, docs, diagrams, video, web pages being read, and the models themselves.

The owner wants three things from it, in this order:

1. GitHub stars and a name in the developer community.
2. A tool that solves slop for people across every area where it shows up, not one niche.
3. If it gets popular, income from sponsorship (GitHub Sponsors, company sponsors) and ads on its web pages.

The before and after is the product. People share screenshots of a fix, and that is how impeccable and hallmark spread. A score exists only to label the change ("78 to 12"), never as the main output.

## Market, as of 2026-12-15

Measured with `gh search repos` on the day. Star counts are taken as reported.

| Area | Largest existing projects | Gap |
| --- | --- | --- |
| Web UI | taste-skill 129k, impeccable 126k, hallmark 70k, heydamir/unslop 30k | crowded |
| English prose | stop-slop 19.6k, no-ai-slop 14.2k, dozens of small "unslop" skills | crowded |
| Other languages | Korean im-not-ai 7k, Chinese shuorenhua 3k | Indonesian: adhiprib/humanizer-indonesia 460, others 0 to 1 |
| Code | dmmulroy/anti-slop 6.7k (Oxlint), desloppify 4.3k | per-language gaps (Go, Rust, shell, Terraform) |
| Diagrams | diagram-design 82k | one player |
| Motion and video | motionmaxxing 2.2k | thin |
| PRs | peakoss/anti-slop 899 (closes slop PRs) | nobody rewrites commit messages or PR bodies |
| Deterministic prose lint | vale-ai-tells 155, vale-llm-slop 36 | thin |
| Reading the web | ai-ublock-blacklist 741 (blocks sites) | nobody cleans the page you are reading |
| Models | heretic 47k (edits weights) | no open leaderboard of slop per model |

The projects that grew large are agent skills aimed at developers, with names that are easy to remember. Detectors and classifiers mostly stay under 200 stars.

## Goals

- One repo and one name collect all stars and sponsorship.
- Every area produces a before and after a person can screenshot or link.
- Detection is deterministic: rules and patterns, no LLM call, free to run, usable in CI, and every finding points at a line and a named rule.
- Rewriting uses the LLM the user already runs (Claude Code, Codex, Cursor), so a fix costs the project nothing.
- Indonesian prose and commit/PR text are first-class from release 1, because nobody else covers them well.

## Non-goals

- Guessing whether a human or a model wrote something. Rules name patterns a reader can check; they do not judge authorship.
- Replacing the large UI or diagram projects on day one. Those packs ship later and must reach parity on their own merit.
- A hosted service in release 1.

## Anti-goals

These would make the project a failure even if it runs:

- A "humanizer" sold as a way to pass AI detectors in school or at work. Confirmed by the owner. It invites the wrong users and bad press; adhiprib/humanizer-indonesia takes the same stance. No feature, doc or marketing line promises detector evasion.
- A fix that changes what the text says, or invents facts, numbers or sources.
- False positives that make the tool look stupid on a screenshot. Precision beats recall: a missed tell costs less than flagging good writing.
- The project's own README, docs, release notes or social posts containing slop. They are run through the tool before shipping.
- Ten thin packs. A pack ships only when its fixtures pass and its before and after examples look convincing.

## Constraints

- Zero em dashes and en dashes in any prose in the repo. Checked by grep in CI (the tool checks itself).
- Fixtures and examples contain no real employer, client or personal data. Synthetic samples only.
- Rules borrowed or adapted from other projects keep their license terms and get credited in the pack. Check each reference repo's license before borrowing.
- `npm publish` happens only after the owner says yes to the exact package and version.
- Builds, tests and any browser work run on a remote build machine, not the owner's laptop.
- Repo language is English. Indonesian appears only as rule examples and fixtures inside the Indonesian pack.

## Approaches considered

| | Approach | Trade-off |
| --- | --- | --- |
| 1 | One repo, one core, many entry points | One place for stars. Adding an area means adding one pack folder. Needs a clear structure from the start. |
| 2 | One repo per area under one org | Each area releases on its own, but stars split across ten repos, which works against the goal. |
| 3 | Markdown skill files only, no engine (like stop-slop) | Fastest to ship, but cannot power a CLI, CI check, web demo, browser extension or leaderboard. |

The owner picked approach 1.

## Names

- Repo and npm package: `killslop-anything` (free on GitHub and npm on 2026-12-15; not reserved yet).
- CLI command: `killslop` (the `bin` name of the package, so `npx killslop-anything` and, once installed, `killslop` both work).
- Neighbours to stay distinct from: yetone/kill-ai-slop (1.5k) and erkamyaman/unslop-anything (3.9k). The README says plainly how this project differs: ten areas, before and after, Indonesian.
- Domain and social handles: not checked.

## Shape

### Packs

Each area is a pack. A pack holds:

- **Rules**: deterministic detectors. Each rule has an id (`prose.en.binary-contrast`), a short name, a severity, what it matches, why it reads as slop, and how to fix it.
- **Recipe**: instructions an LLM follows to rewrite what the rules flagged, without changing meaning.
- **Autofixes**: the subset of rules safe to fix without an LLM (dash replacement, banned filler words, trailing summary lines where the pattern is exact).
- **Fixtures**: for every rule, at least one sample it must flag and one clean sample it must not flag.
- **Showcase**: two or three before and after pairs good enough to put in the README.

### Entry points

| Entry point | Release | What it does |
| --- | --- | --- |
| Agent skill | 1 | Generated from the packs. The agent runs `killslop check`, rewrites with the recipe, runs the check again, and shows before and after with the score change. |
| CLI `killslop` | 1 | `check` (findings and score), `fix` (autofixes only, prints a diff), `diff` (before and after of two files with scores). Reads files, stdin and git refs. |
| commit-msg hook | 1 | `killslop check --pack commit` on the message; blocks or warns. |
| GitHub Action | 3 | Runs `check` on PR bodies, changed docs and changed code; comments findings. |
| Web demo | 4 | Paste text or a URL, get before and after with a shareable link and image card. Runs on owner-hosted infra with a daily quota. Ad and sponsor slots live here. |
| Leaderboard | 4 | Same rules applied to fixed prompts across models; slop score per model per area, refreshed when a model ships. |
| Browser extension | 5 | Flags slop on the page being read and offers a cleaned view. |

### Coverage of all ten areas

The core must not assume that input is lines of text. Release 1 only ships text packs, but the core contract has to fit every area below without a rewrite. A pack declares which input kind it reads, and a finding carries a location of the matching kind.

| Area | Input kind | Finding location | Deterministic detection | Fix | Before and after shown as |
| --- | --- | --- | --- | --- | --- |
| Prose EN | text, Markdown | line and column range | phrase and pattern rules | LLM recipe, some autofixes | text diff |
| Prose ID | text, Markdown | line and column range | Indonesian phrase and pattern rules | LLM recipe, some autofixes | text diff |
| Commit and PR | git message, PR body | line range in the message | message rules (length, filler, recap) | LLM recipe | old and new message |
| Web UI | source files and rendered page (DOM, computed CSS, screenshot) | file and line, or CSS selector | rules over CSS values, class patterns, layout metrics | LLM recipe editing source | two screenshots |
| Code | source files, parsed to an AST | file and line range | AST rules (filler comments, empty wrappers, fake fallbacks) | autofix where safe, else LLM recipe | code diff |
| Docs | Markdown and docs folders | file and line range | prose rules plus structure rules (heading noise, empty sections) | LLM recipe | text diff |
| Diagrams | Mermaid and other diagram source | file and node id | rules over the graph (label length, node count, crossing edges) | LLM recipe | two rendered images |
| Motion and video | timeline source (HTML, Remotion) and rendered frames | file and line, or timestamp | rules over easing, durations, stock transitions | LLM recipe | two clips or frame strips |
| Web pages being read | DOM of the current page | DOM node | prose rules run on page text | cleaned view in the extension | page with and without highlights |
| Models | model outputs for a fixed prompt set | output id plus the inner location | all packs above, run on the outputs | none; this area measures | score table per model |

So the core holds four things that every pack shares: input kinds with their loaders, the finding type with a location union (text range, file and line, selector, node id, timestamp), the score, and the before and after renderer. Release 1 implements the text loader, text range location and text diff, and defines the other location variants as types so later packs plug in without changing existing ones.

### Score

0 to 100, computed only from rule findings, so every point traces to a line and a rule. The formula is the builder's call, with two limits: it must be stable across runs on the same input, and length must not decide it (normalise per 1,000 words or per file).

## Releases

| Release | Packs and entry points | Announcement hook |
| --- | --- | --- |
| 1 | Core, prose EN, prose ID, commit and PR; skill, CLI, commit-msg hook | "Kill slop in your writing and your git log, in English and Indonesian" |
| 2 | Web UI, code | before and after screenshots of a page and a diff |
| 3 | Docs, diagrams; GitHub Action | slop check on every PR |
| 4 | Web demo, leaderboard | "which model writes the most slop" |
| 5 | Browser extension, motion and video | cleaning pages as you read |

Each release gets its own design pass before it is built. This document covers the core and release 1 in detail; the rest is direction.

## Decided by the owner

- Purpose: stars and name, solve slop across every area, sponsorship and ad income if it grows.
- Product: fix and show before and after, not only detect.
- Scope: all ten areas.
- Approach 1, and the release order above.
- Names: repo and npm package `killslop-anything`, renamed by the owner on 2026-12-15.
- The core must fit every one of the ten areas, even though release 1 ships only text packs.
- No detector evasion features (see Anti-goals).
- The owner reviews every Indonesian rule and its fixtures before release 1 ships.

## Calls made by the designer

- Stack: TypeScript on Bun, so CLI, web and extension share code.
- Deterministic detection; LLM rewriting through the user's own agent. No API key needed in release 1.
- Precision over recall.
- License: MIT.
- Repo owner: the owner's personal GitHub account, public.
- The two areas that do not fit "fix" directly were reshaped: blocking slop sites became a browser extension that cleans the page; model-level work became the leaderboard.

### Release 1 details

- **Rule sources.** The reference repos listed under Market, plus the owner's own writing rules (zero dashes, no "not X but Y", no rule-of-three padding). Before a rule is adapted, check the source repo's license. MIT or Apache: adapt and credit. No license or incompatible: write the rule from scratch in our own words and credit the idea only. Third-party skills installed on the owner's machine count as their upstream repos, with the same license check.
- **Release 1 bar.** Roughly 20 rules for prose EN, 15 for prose ID, 10 for commit and PR. Every rule has at least one flagged and one clean fixture, and a pack also runs against a clean corpus (well-edited human writing) where false positives must stay at zero. Counts are a target, the zero false positive bar is not negotiable.
- **`fix`.** Prints a diff by default. `--write` edits files in place. It never rewrites git history; for a commit it prints the improved message.
- **Hook.** `killslop hook install` writes a `commit-msg` hook into the current repo. Default is warn; `--block` makes it fail the commit.
- **Exit codes.** `check` exits 1 when any finding has severity `error`, 0 otherwise. `--max-score N` adds a score threshold. Same behaviour in the hook and the later Action.
- **Skill format.** A Claude Code skill folder, plus an `AGENTS.md` snippet that Codex and Cursor read. Both are generated from the packs.
- **Recipe quality.** Each showcase pair is checked in CI: the "after" must score lower than the "before" and must not trigger any `error` rule. Whether the meaning stayed the same is reviewed by a person before a showcase is added.

## Left to the builder

- Rule file format (YAML, TS modules) and how the skill file is generated from packs.
- Parsers per pack (Markdown, git trailers, later CSS and AST).
- Score formula within the limits above.
- Exact CLI flags and output format beyond the ones above, including a JSON mode for CI.
