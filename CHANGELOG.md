# Changelog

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
