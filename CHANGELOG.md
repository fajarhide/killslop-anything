# Changelog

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
