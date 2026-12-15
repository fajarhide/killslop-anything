# Roadmap

killslop-anything covers ten areas. Release 1 (0.1.0) shipped three of them: English prose, Indonesian prose, and commit messages and PR bodies. This file says what comes next, in order, and why the other seven are not out yet.

There are no dates. A release ships when its packs pass the bar below, not on a calendar.

## Why seven areas are not out yet

Each area needs something release 1 did not have to build:

- **A different parser.** Prose is lines of text. Code needs a syntax tree per language, UI needs CSS and markup, diagrams need a graph, video needs a timeline.
- **A renderer for the before and after.** A text diff is enough for prose. UI, diagrams and video only make sense as two screenshots, two images or two clips, which means a headless browser or a render step.
- **Money or a review process.** The model leaderboard pays for API calls on every run. The web demo needs hosting and a quota. The browser extension goes through store review.
- **Its own rules, fixtures and clean corpus.** Every pack has to meet the same precision bar as release 1 before it ships, and that is most of the work.

Shipping all ten at once would have meant ten thin packs, which the design lists as an anti-goal.

## The bar every pack has to meet

- Each rule has at least one sample it must flag and one near miss it must leave alone.
- A corpus of plain, well-made work in that area (edited prose, clean code, designed pages) produces zero `error` and `warn` findings.
- Each pack has two or three before and after pairs in `showcase/`, and CI checks that every "after" scores lower than its "before".
- The CLI stays light. Heavy tools (a browser, a renderer) are optional and only load for the packs that need them.

## 0.1.x: finish release 1

- Done: native-speaker review of the Indonesian rules (`docs/review/prose-id-rules.md`), with the fixes listed in CHANGELOG.md.
- Done: Indonesian before and after examples in `showcase/prose-id/`.
- Done in 0.1.1: minors from the release 1 review: a code fence indented under a list item, a dash at the start of a line, keeping a backup when `hook install --force` replaces an existing hook, one binary file aborting a whole run, `UTILIZE` fixed as `Use`, and `core.commentChar`.

## Release 2: code and web UI

**Code.** Comes first, because it needs no browser.

- Input: source files, parsed into a syntax tree. One parser library for several languages (tree-sitter or similar), starting with TypeScript and JavaScript, then Python, Go and shell.
- Candidate rules: comments that restate the next line, section banner comments, comments that narrate the change ("Added X to handle Y"), `try`/`catch` blocks that swallow the error, wrappers that only pass their arguments through, fallbacks that hide missing required config, leftover debug logging.
- Fix: autofix for the safe ones (delete a comment that restates the code), the agent recipe for the rest.
- Before and after: code diff with the score change.

**Web UI.**

- Input: CSS, Tailwind classes and markup (HTML, JSX) first; the rendered page second.
- Candidate rules: one font and one accent gradient everywhere, emoji as icons, the same large radius and drop shadow on every card, a centered hero over three feature cards, low contrast text.
- Fix: the agent recipe edits the source.
- Before and after: two screenshots. The screenshot step uses a headless browser installed as an optional dependency, so `npx killslop-anything check` stays fast for everyone else.

## Release 3: docs, diagrams, GitHub Action

**Docs.** Prose rules plus structure rules for READMEs and docs folders: a heading over a single sentence, a wall of badges, a table of contents on a short page, a features list made of adjectives, a "Getting started" that repeats the install section.

**Diagrams.** Rules over Mermaid source first: labels that are full sentences, too many nodes in one view, decorative emoji, every node the same shape. Rendering the before and after as images is optional, for the same reason as screenshots.

**GitHub Action.** Runs `check` with the `pr` pack on the PR body and with the matching pack on changed docs and code, then posts one comment with the findings.

## Release 4: models and the web demo

**Model leaderboard.** A fixed set of prompts per area, run against each model, scored with the same packs. The prompts, raw outputs and rule version are published next to the table so anyone can rerun it. It is refreshed when a new model ships. Open question: who pays for the API calls.

**Web demo.** Paste text or a URL and get findings, autofixes and a before and after with a link to share. Hosted with a daily quota. Open question: whether the demo also rewrites with a model (that costs money per use) or only shows findings and autofixes.

## Release 5: web pages being read, motion and video

**Browser extension.** Runs the prose packs on the page you are reading, highlights the findings and offers a reading view without them. Ships to the Chrome and Firefox stores.

**Motion and video.** Rules over animation source (HTML and CSS timelines, Remotion): stock easing curves, every transition the same length, the same entrance on every element. Before and after as frame strips or two short clips. This needs a render step and comes last because it is the heaviest.

## Not on the roadmap

Making text pass AI detectors. Guessing whether a person or a model wrote something. The [README](README.md) explains why.
