# Roadmap

killslop-anything covers ten areas. Release 1 (0.1.0) shipped three of them: English prose, Indonesian prose, and commit messages and PR bodies. 0.2.0 added code, the first half of release 2. 0.3.0 added Chinese prose, 0.4.0 added the GitHub Action from release 3, 0.5.0 added Japanese prose, and 0.6.0 added web UI, which completes release 2. This file says what comes next, in order, and why the other areas are not out yet.

There are no dates. A release ships when its packs pass the bar below, not on a calendar.

## Why the other areas are not out yet

After 0.6.0, releases 1 and 2 are complete, along with Chinese and Japanese prose and the GitHub Action from release 3. Each area still left (docs, diagrams, the model leaderboard, the web demo, the browser extension, motion and video) needs something the released packs did not have to build:

- **A different parser.** Docs need structure rules across a page or a folder, diagrams need a graph, video needs a timeline.
- **A renderer for the before and after.** A text diff is enough for prose. Diagrams and video only make sense as two images or two clips, which means a render step like the headless browser behind `killslop shot`.
- **Money or a review process.** The model leaderboard pays for API calls on every run. The web demo needs hosting and a quota. The browser extension goes through store review.
- **Its own rules, fixtures and clean corpus.** Every pack has to meet the same precision bar as release 1 before it ships, and that is most of the work.

Shipping every area at once would have meant thin packs, which the design lists as an anti-goal.

## The bar every pack has to meet

- Each rule has at least one sample it must flag and one near miss it must leave alone.
- A corpus of plain, well-made work in that area (edited prose, clean code, designed pages) produces zero `error` and `warn` findings.
- Each pack has two or three before and after pairs in `showcase/` (`ui` ships one, a full landing page), and CI checks that every "after" scores lower than its "before".
- The CLI stays light. Heavy tools (a browser, a renderer) are optional and only load for the packs that need them.

## 0.1.x: finish release 1

- Done: native-speaker review of the Indonesian rules (`docs/review/prose-id-rules.md`), with the fixes listed in CHANGELOG.md.
- Done: Indonesian before and after examples in `showcase/prose-id/`.
- Done in 0.1.1: minors from the release 1 review: a code fence indented under a list item, a dash at the start of a line, keeping a backup when `hook install --force` replaces an existing hook, one binary file aborting a whole run, `UTILIZE` fixed as `Use`, and `core.commentChar`.

## Release 2: code and web UI

**Code.** Done in 0.2.0.

- The `code` pack: 19 rules over comments and leftovers in Go, Rust, PHP, JavaScript, TypeScript, shell and Terraform. A character scanner with one table per language finds comments and strings, so no syntax tree or parser dependency was needed.
- Autofix deletes banner and end-marker comments and replaces dashes in comments. Everything else goes through the agent recipe.
- Met the bar: fixtures for every rule, zero `error` and `warn` on a clean corpus of 74 files from before 2022, three pairs in `showcase/code/`.
- Left for later: wrappers that only pass their arguments through, and fallbacks that hide missing required config. Both need more than one line of context to judge.

**Web UI.** Done in 0.6.0.

- The `ui` pack: 17 `info` rules over CSS, Tailwind classes and markup in HTML, JSX, TSX, Vue, Svelte and Astro files, plus `ui.cluster`, the one `warn`. A stock template can use any single pattern, so a file gets the `warn` only when at least 4 distinct patterns stack up and one of them is strong (purple gradient, gradient text, zero-offset glow, cream and terracotta, middle-dot meta, spaced-dash label). The ui score comes only from the cluster.
- `.jsx` and `.tsx` files run both `code` and `ui`, and JSON output has one entry per file and pack.
- Fix: the agent recipe edits the source. No rule has an autofix.
- Before and after: `killslop shot` renders two HTML files or URLs with Playwright, writes a side-by-side image and reports text below WCAG AA contrast as `info`. Playwright is not a dependency, so `npx killslop-anything check` stays fast for everyone else.
- Met the bar: fixtures for every rule, zero `warn` and `error` on 43 human-made UI files from before 2021-06-29 and on 27 stock template files (Bootstrap, Start Bootstrap, Flowbite, Tailwind Labs, shadcn/ui), one pair in `showcase/ui/`.
- Left out of 0.6.0, each a candidate to return as `info` once a corpus shows it stays quiet: an indigo call to action, stock fonts, near-black backgrounds and a dark acid accent (too common in templates, and the acid accent matches this project's own brand), an accent stripe on cards, hover scale, fade-up entrances, endless animation loops, `transition-all` (a quality issue more than a look), numbered steps, generic call-to-action copy (better in a copy pack), an "AI" badge, and a single accent-coloured word in a heading. Layout that only exists after rendering, such as a centred hero or an always-dark page, stays out of `check`.

## Chinese prose

**`prose-zh`.** Done in 0.3.0; rules wait for a native reviewer.

- 11 rules for Simplified and Traditional Chinese. Words are counted with `Intl.Segmenter`, since Chinese has no spaces between words.
- No dash `error`: a double em dash is standard Chinese punctuation, so `dash-density` reports only heavy dash use, as `info`.
- Met the bar: fixtures for every rule, zero findings of any severity on a clean corpus of 51 files (official texts from gov.cn, technical docs, and public-domain literature by Lu Xun and Zhu Ziqing), two pairs in `showcase/prose-zh/`.
- Left for later: a review by a native speaker, and corpus text from news, blogs and chat, which the thresholds have not seen.

## Japanese prose

**`prose-ja`.** Done in 0.5.0; rules wait for a native reviewer.

- 14 rules for Japanese blog posts and docs. Words are counted with `Intl.Segmenter`, and the language check picks Japanese when kana are at least 15% of the letters.
- Only chat leftovers, citation artifacts and emoji headings are `warn`. Everything a careful Japanese writer also does is `info`, including `いかがでしたか` and `参考になれば幸いです`, which Japanese blogs used long before AI.
- Met the bar: fixtures for every rule, zero findings of any severity on a clean corpus of 35 files (27 translated docs and Wikipedia articles from 1990 to 2021, 8 essays and laws), two pairs in `showcase/prose-ja/`.
- Left for later: a review by a native speaker, blog posts under a clear license in the corpus, and a rule for heavy use of `、`, which varies too much between human writers to set one bar.

## Release 3: docs, diagrams, GitHub Action

**Docs.** Prose rules plus structure rules for READMEs and docs folders: a heading over a single sentence, a wall of badges, a table of contents on a short page, a features list made of adjectives, a "Getting started" that repeats the install section.

**Diagrams.** Rules over Mermaid source first: labels that are full sentences, too many nodes in one view, decorative emoji, every node the same shape. Rendering the before and after as images is optional, for the same reason as screenshots.

**GitHub Action.** Done in 0.4.0, moved ahead of the rest of release 3. `uses: fajarhide/killslop-anything@v0` checks the PR body with the `pr` pack and the lines a pull request adds with the pack each file picks. Findings show as annotations and in the job summary, and the PR comment is opt-in. Only added lines are judged. The step passes unless `fail-on` is set.

## Release 4: models and the web demo

**Model leaderboard.** A fixed set of prompts per area, run against each model, scored with the same packs. The prompts, raw outputs and rule version are published next to the table so anyone can rerun it. It is refreshed when a new model ships. Open question: who pays for the API calls.

**Web demo.** Paste text or a URL and get findings, autofixes and a before and after with a link to share. Hosted with a daily quota. Open question: whether the demo also rewrites with a model (that costs money per use) or only shows findings and autofixes.

## Release 5: web pages being read, motion and video

**Browser extension.** Runs the prose packs on the page you are reading, highlights the findings and offers a reading view without them. Ships to the Chrome and Firefox stores.

**Motion and video.** Rules over animation source (HTML and CSS timelines, Remotion): stock easing curves, every transition the same length, the same entrance on every element. Before and after as frame strips or two short clips. This needs a render step and comes last because it is the heaviest.

## Not on the roadmap

Making text pass AI detectors. Guessing whether a person or a model wrote something. The [README](README.md) explains why.
