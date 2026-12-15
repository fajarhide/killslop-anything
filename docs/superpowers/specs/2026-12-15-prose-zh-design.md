# Chinese prose pack design

Date: 2026-12-15. The `prose-zh` item in ROADMAP.md, moved ahead of the web UI by the owner.

## Intent

killslop-anything finds and fixes AI slop in English and Indonesian prose, commits, PRs and code comments. This pack does the same for Simplified Chinese prose, the "AI味" that Chinese readers complain about, and ships a Chinese README so Chinese users can find and use the tool. The reason is reach (see the project goal: stars first).

Nobody on the team reads Chinese. So every rule comes from tells that Chinese sources name themselves, and anything a careful Chinese writer also does is reported as `info`, never `warn` or `error`. A native reviewer is wanted later, like the owner's review of the Indonesian pack.

## Goals

- A `prose-zh` pack, picked automatically for Chinese text, with the rules below.
- Scores that mean the same thing as in English: findings per 1,000 words, with Chinese words counted properly.
- `README.zh.md`, a full Chinese README, linked from the language line of every README.
- Meets the bar in ROADMAP.md: must-flag and near-miss fixtures per rule, a clean corpus with zero `error` and `warn`, and before and after pairs in `showcase/prose-zh/`.
- Version 0.3.0.

## Non-goals

- Traditional Chinese as a separate pack. Phrase patterns match both scripts where it costs one character class, but fixtures, corpus and README are Simplified.
- Typography: spacing between Chinese and Latin text, full-width and half-width punctuation, quote style. zhlint, autocorrect and pangu.js (all MIT) already do this, and none of it is an AI tell.
- Chinese commit messages and PR bodies. They stay on the `commit` and `pr` packs.
- Semantic tells with no fixed wording: rule of three, "正确的废话", vague attribution, defensive hedges.
- Web UI.

## Anti-goals

- `warn` or `error` on text a careful human writes: 公文, theses, news, legal text, tutorials. A false alarm in a language we cannot read is worse than a miss.
- Flagging a single double dash (U+2014 U+2014). It is standard Chinese punctuation.
- A new runtime dependency or a model call.
- Changing any English or Indonesian score.

## Approaches

1. **Phrase list like `prose-id`.** Each hit is a finding. Simple, but 不是…而是, 首先…其次…最后 and 综上所述 are normal Chinese, so it would flag theses and official documents. Rejected.
2. **Density only.** Report a pattern only when it repeats within one text. Safe, but it would also hold back the tells that are near certain on a single hit.
3. **Hybrid (picked by the owner).** Near-certain tells (chat-reply leftovers, citation artifacts) are `warn` per hit. Everything else is a density rule at `info`.

## Sources

Research notes from 2026-12-15. The strongest single source is zh.wikipedia `Wikipedia:AI生成文的特徵`. Others: cssn.cn on "AI味", thepaper.cn, woshipm, Sohu, Tencent News, smzdm on the dash, and the MIT `humanizer-zh` prompt repos (ninggui, deedeekong07-alt). Several lists are translations of the English Wikipedia page and count as weak evidence. No source gives measured human and AI frequencies, so every density threshold is set from our own clean corpus.

## The pack

### Picking the pack

- `detectLanguage` returns `"zh"` when Han characters make up at least 35% of the letters (`\p{L}`) in the masked text. Fenced code and URLs are already masked, so a Chinese README full of English code still counts as Chinese. The bar started at 20% and moved to 35% after the final review: a balanced English and Chinese file measured 27% and lost its English findings, while the lowest Chinese corpus file measured 41%.
- `choosePack` keeps its order. A Chinese `.md` or `.txt` file, or stdin, gets `prose-zh`. `--pack prose-zh` works as usual.
- `Pack.lang` gains `"zh"`.

### Word count

`wordCount` counts each run of Han characters with `Intl.Segmenter("zh", { granularity: "word" })` and counts everything else with the current regex. Text without Han characters gets exactly the same count as today, so English and Indonesian scores do not move. A test pins that. `Intl.Segmenter` ships with Node 16 and later and with Bun; checked on az-ind: "值得注意的是，人工智能正在改变我们的生活。" gives 10 words.

### Density rules

A density rule collects its matches over the whole text. It reports them only when both hold: at least `min` matches, and at least `perK` matches per 1,000 words. When it reports, every match is a finding, so each has a location. One helper (`densityRule`) builds these, next to `patternRule`. Thresholds start at the lowest values for which the clean corpus produces no finding for that rule, and are written in the recipe.

### Rules

Prefix `prose.zh`.

| id | severity | kind | what | fix |
| --- | --- | --- | --- | --- |
| `assistant-leftover` | warn | per hit | Chat-reply text: 希望(这/以上内容)对你/您有(所)帮助, 当然可以！ at a sentence start, 你说得对, 这是一个很好的问题/观察, 作为一个 AI/人工智能(语言模型), 根据我的训练数据, 我的知识截止. | Delete a closing 希望…帮助 sentence that ends the text or a paragraph. Others: recipe. |
| `citation-artifact` | warn | per hit | `utm_source=chatgpt.com`, `utm_source=openai`, `turn0search0`, `citeturn0search0` and similar. | Remove the `utm_source` parameter; delete a bare `turnNsearchN` token. |
| `emoji-heading` | warn | per hit | Shared rule, same as English and Indonesian. | none |
| `not-but` | info | density | 不是…而是, 并非…而是, 不仅仅是…而是, 不只是…更是, 与其说…不如说, within one sentence. | recipe |
| `stock-phrase` | info | density | 值得注意的是, 需要指出的是, 总而言之, 综上所述, 总的来说, 由此可见, 不难看出. | recipe |
| `inflated-significance` | info | density | 至关重要, 具有重要意义, 意义重大, 发挥着关键作用, 奠定了基础, 开启新篇章, 深入探讨, 重塑, 令人叹为观止. | recipe |
| `connector-opener` | info | density | A paragraph that opens with 此外, 然而, 因此, 与此同时, 另一方面 or 总之. Fires when 3 or more paragraphs do it, and they are at least 40% of the paragraphs. | recipe |
| `first-second-last` | info | per paragraph | 首先, 其次 and 最后 (or 再次/然后) all inside one paragraph. | recipe |
| `era-opener` | info | per hit | 在当今…时代 / 在这个…的时代 / 在…飞速发展的今天 at the start of the text or of a paragraph. | recipe |
| `dash-density` | info | density | The double dash (U+2014 U+2014) used often. A single dash never fires. | recipe |
| `bold-label` | info | density | Lines that start with a bold label and a colon, `**原理**：`, three or more times. | recipe |

Left out on purpose, with the reason: 赋能, 抓手 and 闭环 (human tech writing uses them as much as AI does), 截至 alone (financial reports), mixed quote styles and scare quotes (weak evidence).

### Recipe

`src/packs/prose-zh/recipe.md`, in English like the other recipes, one short paragraph per rule: delete chat leftovers, say the point instead of 不是…而是, cut stock phrases and keep the sentence, replace inflated significance with the concrete effect, vary or drop paragraph connectors, keep one dash where a pause is meant and use a comma or full stop elsewhere. The skill (`SKILL.md`) carries it as for the other packs.

## Clean corpus

`test/corpus/clean/zh/`: at least 20 Chinese files written by humans before 2022, chosen to include the writing most likely to trip the rules:

- Official and legal text: laws, regulations and government notices, which Article 5 of the Chinese copyright law leaves without copyright.
- Technical docs and tutorials from open-source projects under MIT, Apache-2.0 or CC BY, at pinned commits before 2022.

`SOURCES.md` lists source, date, license and path per file, and a fetch script rebuilds the corpus, like the code corpus. The test expects zero `error` and `warn`. Info findings are allowed but counted, and the count goes in the PR body.

## Docs

- `README.zh.md`: a full translation of `README.md`, same structure and images. Its first lines say in Chinese and English that it was machine-assisted and needs native review, and invite a PR. It must score 0 under `prose-zh` with no `warn`.
- The language line in `README.md`, `README.id.md` and `README.zh.md` links all three.
- `showcase/prose-zh/1` and `2`: before and after pairs, and a rendered `assets/compare-zh.png` shown in all READMEs. Rendering needs a CJK font (Noto Sans SC) on az-ind.
- ROADMAP marks `prose-zh` done and says the rules wait for a native reviewer. CHANGELOG gets `## 0.3.0`. Credits name zh.wikipedia `Wikipedia:AI生成文的特徵` and the `humanizer-zh` repos as sources of ideas.

## Calls made after the builder check

These were settled by the designer, not the owner, and can be changed.

- **Dashes.** `prose-zh` leaves out the shared `dashRules`, which flag every U+2014 as an error and would hit every double dash. `dash-density` counts a run of two or more U+2014 as one and lone U+2014 or U+2013 together. No dash finding is ever above `info` in this pack.
- **Fixes.** Only `assistant-leftover` (the closing 希望…帮助 sentence) and `citation-artifact` have a fix. Every other rule is report-only.
- **Boundaries.** Sentences end at 。！？ and their ASCII forms. A paragraph is a block between blank lines; in a file with no blank lines at all, each non-empty line is a paragraph. `connector-opener` and `first-second-last` use that definition.
- **Language detection.** Any kana (`\p{Script=Hiragana}`, `\p{Script=Katakana}`) or hangul in more than a trace (1% of letters) rules out `zh`, so Japanese and Korean stay on the English pack. A test pins that `README.md` and `README.id.md`, which quote Chinese examples, still pick their own packs.
- **Word count fallback.** If `Intl.Segmenter` is missing (Node built without ICU), each Han character counts as one word. Node 18.3 and later ship full ICU by default, so this is a guard, not the normal path.
- **Thresholds.** Each density rule must flag its must-flag fixture, a realistic AI-style passage of about 300 to 500 characters, and stay silent on the clean corpus. If no threshold does both, the rule is dropped from 0.3.0 and the reason goes in the PR body. A rule is never kept with a threshold so high that its own fixture fails.
- **README.zh.md bar.** Zero `error` and `warn`. Example tells quoted in the README go in inline code, which the masker already hides, so in practice it scores 0. The disclaimer is one line in Chinese and one in English at the top: machine-assisted translation, native review welcome, PRs welcome. It is held to the same bar.
- **npm package.** `README.zh.md` is not added to `files`; npm shows only `README.md`, and its links go to GitHub.

## Left to the builder

- Exact regexes, including the Traditional character classes.
- The density helper's shape, as long as findings keep locations.
- Thresholds, from the corpus as described.
- Which official documents and repos make up the corpus.
