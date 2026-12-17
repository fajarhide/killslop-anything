# Changelog

## 0.6.1

Documentation and diagram cleanup for 0.6.0.

- Split the intro and pack-selection walls of text across `README.md`, `README.id.md`, `README.zh.md` and `README.ja.md`, aligned table header casing and bold formatting, and added the missing Japanese and `Intl.Segmenter` notes in `README.zh.md`.
- Updated `assets/how-it-works.svg` to show all 8 packs (109 rules), `.tsx` dual-pack checks (`code` and `ui`), and matching dark/lime styling.

## 0.6.0

The `ui` pack: the stock look of generated web pages, in CSS, Tailwind classes and markup.

- `.css`, `.scss`, `.html`, `.htm`, `.vue`, `.svelte` and `.astro` files now go to the `ui` pack. Before 0.6.0 a file named on the command line was checked as prose, and a directory walk skipped them; `--pack prose-en` (or another prose pack) still checks one as prose. A dash in the copy of an `.html` or `.vue` file was a prose `error` and made `check` exit 1; with `ui` it is not reported, so the same run exits 0. `.jsx` and `.tsx` files now run both `code` and `ui`. `--pack` still forces one pack.
- JSON output has one entry per file and pack, so a `.tsx` path appears twice. The entry shape is unchanged. This changes what a JSON consumer can expect, and it ships in a minor version because the project is before 1.0.
- 18 rules. 17 are `info`: `purple-gradient`, `gradient-text`, `glow-shadow`, `cream-terracotta`, `middle-dot-meta`, `spaced-dash-label`, `glass-stack`, `eyebrow-caps`, `hero-pill`, `arrow-buttons`, `icon-card-grid`, `uniform-card-kit`, `emoji-icons`, `stat-banner`, `fake-terminal`, `placeholder-people` and `sparkle-icons`. `ui.cluster` is the one `warn`: it fires when a file has at least 4 distinct `ui` rules and one of them is strong. No `ui` rule has a fix.
- The ui score is 0 unless `ui.cluster` fires, and then `min(100, 20 * D)` with D the distinct rules in the cluster. `info` notes never raise it, so `--max-score` and the Action's `fail-on: score` keep passing on stock templates.
- Colour, icon and placeholder-name lists sit in one data file, each entry with its source and date.
- `killslop shot <before> <after>` renders two HTML files or URLs, writes `before.png`, `after.png` and `compare.png`, and reports text below WCAG AA contrast as `info`. It needs Playwright, which is not a dependency; without it `shot` prints the install command and exits 2. Under `npx` or a global install it also finds Playwright installed in the current project.
- Tested on 43 human-made UI files from 7 projects, all committed before 2021-06-29, and on 27 stock template files from Bootstrap, Start Bootstrap, Flowbite, Tailwind Labs and shadcn/ui. Both sets get zero `warn` and `error` and a ui score of 0.
- Directory walks now skip `coverage/` and `*.min.css` and `*.min.html` files, for every pack.
- `showcase/ui/1`: a landing page before and after, drawn in `assets/compare-ui.png`.

## 0.5.0

The `prose-ja` pack: AI slop in Japanese prose, for blog posts and docs.

- Picked by language when kana are at least 15% of the letters and Han plus kana at least 35%. The check runs before the Chinese one, and English, Indonesian and Chinese files keep their packs and scores.
- Words in a run with kana are counted with `Intl.Segmenter("ja")`. Word counts for text without kana do not change.
- 14 rules. `prose.ja.assistant-leftover`, `prose.ja.citation-artifact` and `prose.ja.emoji-heading` are `warn`. The other eleven are `info`. Only `citation-artifact` has a fix: it removes `utm_source=chatgpt.com` and `turn0search0` tokens.
- `いかがでしたか` (`seo-closer`) and `参考になれば幸いです` (`helpful-closer`) are `info`, since Japanese blogs used both long before AI.
- Five density rules report only when a file has 3 or more matches and at least 4 per 1,000 words: `stock-phrase`, `inflated-significance`, `not-but`, `dash-density` and `bold-label`. `connector-opener` needs 3 matching paragraphs and 40% of all paragraphs. `ending-repeat` needs 4 sentences in a row with the same last 5 characters.
- Thresholds were set from a clean corpus of 35 files: 27 modern texts from 1990 to 2021 (Vue, MDN and Python docs in Japanese, and Japanese Wikipedia articles) and 8 older ones (essays by Terada Torahiko and laws from e-Gov). The corpus has zero findings of any severity.
- The rules have not had a native-speaker review yet.
- `README.ja.md`, a machine-assisted Japanese translation of the README. All four READMEs link each other.

## 0.4.0

A GitHub Action: `uses: fajarhide/killslop-anything@v0`.

- Checks the PR body with the `pr` pack and the lines a pull request adds with the pack each file picks. Findings show as annotations on "Files changed" and as a full report in the job summary, and both work on pull requests from forks.
- Only added lines are judged. Older findings in a changed file show as a count in the summary and do not count toward `fail-on`. A file with no patch from the API (diff too large) is skipped and named in the summary.
- Inputs: `pr-body`, `files`, `fail-on` (`none`, `error` or `score`), `max-score`, `comment`, `version` and `exclude`. The default `fail-on: none` never fails the step on findings. `fail-on: score` fails when a score is above `max-score` or any finding is an error.
- `comment: true` posts or updates one PR comment and needs `pull-requests: write`. A read-only token gives a notice and the step still passes.
- The PR body check is skipped when the PR author is a bot.
- The action runs the npm version in `package.json` at its ref, installed into a temp dir with `--ignore-scripts`, never from the PR checkout. When `dist/cli.js` exists at the action path it runs that instead, which is how this repo tests its own branch.
- `check --format text|json|github`. `github` prints workflow annotations, errors first, and appends a Markdown report to `$GITHUB_STEP_SUMMARY` when it is set. `--json` stays as a short form of `--format json`.
- `--files-from <list>` on `check` and `fix` reads paths one per line, through the same filter as a directory walk. A path inside a directory the walk skips (dot directories, `node_modules`, `vendor`, `dist`, `build`, `target`, `.terraform`) is left out with a note. A line may carry line ranges, `path:3-7,12`, and then only findings that start in a range count, and the score uses only those. JSON output gains `older`, the count of findings left out by the ranges.
- `.github/FUNDING.yml` adds a sponsor link.

## 0.3.0

The `prose-zh` pack: AI slop in Chinese prose, Simplified and Traditional.

- Picked by language when Han characters are at least 35% of the letters, so a file that is half English and half Chinese stays on the English pack. Kana or hangul above 1% keeps Japanese and Korean on the English pack.
- Words are counted with `Intl.Segmenter`, so the score works without spaces between words.
- 11 rules. `prose.zh.assistant-leftover` and `prose.zh.citation-artifact` are `warn` and have a fix: the closing `希望这些内容对你有帮助` sentence is deleted, and `utm_source=chatgpt.com` and `turn0search0` tokens are removed. `prose.zh.emoji-heading` is `warn`. The other eight are `info`.
- Five density rules report only when a file has 3 or more matches and the rate per 1,000 words reaches the threshold: `not-but` 4, `stock-phrase` 4, `bold-label` 4, `inflated-significance` 1.5, `dash-density` 10.5. `connector-opener` needs 3 matching paragraphs and 40% of all paragraphs.
- Thresholds were set from a clean corpus of 51 files: 23 official texts from gov.cn, 20 technical docs from four open-source projects, and 8 public-domain literature files. The corpus has zero findings of any severity.
- There is no dash `error` in this pack, since a double em dash is standard Chinese punctuation.
- The rules have not had a native-speaker review yet.
- `README.zh.md`, a machine-assisted Chinese translation of the README.

## 0.2.0

The `code` pack: AI slop in source code comments and leftovers.

- Go, Rust, PHP, JavaScript, TypeScript, shell and Terraform, picked by file extension or a shell `#!` line. `--lang` sets the language for stdin.
- 19 rules, from `code.placeholder` (error) for elided code such as `// ... rest of code` to `code.assistant-signoff`, `code.restating-comment`, `code.debug-leftover`, `code.emoji-output` and `code.tf-restating-description` (warn).
- `code.assistant-voice`, `code.swallowed-error` and `code.change-narration` are `info`, because careful human code uses the same shapes and they fired on the clean corpus.
- `check` and `fix` accept directories. The walk takes source files and Markdown (plus `.txt` with a prose `--pack`), follows `.gitignore` inside a git work tree, and skips symlinks, vendored and generated files. A file in the walk that is not valid UTF-8 is reported and skipped without exit 2.
- `fix` only deletes banner and end-marker comments and replaces dashes inside comments. It never changes code or strings, and in `.jsx` and `.tsx` files it only reports.
- The dash fix in prose no longer deletes inline code or a URL that follows a dash at the end of a line. This bug was also in 0.1.1.
- Wider run before release: 27,540 files in 21 open-source projects at tags from before 2022, 0 errors across all seven languages.
- The skill carries a recipe for every code rule, and `AGENTS.md` points to it. The skill installs with `npx skills add fajarhide/killslop-anything`.

## 0.1.1

Fixes from the release 1 review:

- A code fence indented under a list item is masked like any other fence.
- `fix` drops an em or en dash that opens a line, where it used to write `, `.
- `UTILIZE` is fixed as `USE`, keeping the case.
- `hook install --force` keeps a foreign hook as `commit-msg.killslop-backup`, and `hook uninstall` puts it back.
- `check` and `fix` report a binary or unreadable file and go on with the others. The run still exits 2.
- A `COMMIT_EDITMSG` follows `core.commentChar` when it drops comment lines.

Indonesian rules after the owner's review:

- `prose.id.binary-contrast` is `info` now, since `bukan hanya X, tetapi juga Y` is standard formal Indonesian. It also catches the form without a comma.
- `prose.id.mari-kita` no longer flags `Mari kita bahas`.
- `prose.id.stock-words` no longer flags `secara signifikan` or `komprehensif`.
- `prose.id.transition-opener` also flags `Tak hanya itu,`, and `Dengan demikian,` or `Oleh karena itu,` at the start of a paragraph.
- `prose.id.sycophancy` also flags `Semoga membantu ya`.
- New `prose.id.promo-words` (info): `menghadirkan`, `hadir untuk`, `kian`, `ekosistem`, `sinergi`, `optimal`, `memanfaatkan`, `mulus`.

## 0.1.0

First release.

- `check`, `fix`, `diff` and `rules` commands.
- Packs for English prose (20 rules), Indonesian prose (16 rules), commit messages (10 rules plus the shared dash and word rules) and PR bodies (the commit rules without the subject-line ones).
- A `commit-msg` hook that warns or blocks.
- A Claude Code skill and an `AGENTS.md` generated from the packs.
