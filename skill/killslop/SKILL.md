---
name: killslop
description: Find and fix AI slop in English, Indonesian, Chinese or Japanese prose, commit messages, PR bodies, source code comments and web UI (CSS, Tailwind classes, markup), then show a before and after with a score. Use when asked to unslop, de-AI, clean up or tighten a draft, README, commit message, PR description, code comments or a generic-looking page, or to check whether text, code or UI reads as AI-written.
---

# killslop

Deterministic rules find the slop; you rewrite the flagged spans. The CLI never calls a model.

## Loop

1. Run `npx killslop-anything check --json <file>` (or pipe text with `-`). For a commit message use `--pack commit`, for a PR body `--pack pr`, and for the last commit `--git HEAD`.
2. Rewrite only the flagged spans, following the recipe for that pack below. Keep the meaning and the writer's voice. Keep code, inline code, URLs and quotes byte for byte. Never add facts, numbers or sources.
3. Run `check` again on the result. Repeat until no `error` findings are left and the warnings that remain are ones the writer would keep.
4. Show the before and after: save both versions and run `npx killslop-anything diff <before> <after>`. Its last line is the score change, for example `score 72 -> 8 (9 findings fixed)`.
5. Safe mechanical fixes (dashes, `utilize`, `in order to`) can be applied with `npx killslop-anything fix --write <file>`.

Never rewrite git history. For a commit, print the improved message and let the user amend it.

## Packs

- `prose-en`: Prose (English)
- `prose-id`: Prose (Indonesian)
- `prose-zh`: Prose (Chinese)
- `prose-ja`: Prose (Japanese)
- `commit`: Commit messages
- `pr`: PR bodies
- `code`: Source code comments and leftovers
- `ui`: Web UI

The CLI picks the packs for each input: `--pack` wins and gives one, git messages get `commit`, UI files (.css .scss .html .htm .vue .svelte .astro) get `ui`, .jsx and .tsx get both `code` and `ui` with one result per pack, source files get `code` by extension (Go, Rust, PHP, JavaScript, TypeScript, shell, Terraform; use `--lang` for stdin), other text gets `prose-en`, `prose-id`, `prose-zh` or `prose-ja` by language.

## Pack prose-en

### Rewrite recipe: English prose

Rewrite only the spans `killslop check` flagged. Keep everything else byte for byte.

- Keep the meaning. Never add a fact, number, name, source or example that is not in the original.
- Keep the writer's voice: their words, bluntness, humor and doubts. Do not polish a rough draft into a generic one.
- Keep code, inline code, URLs and quoted text exactly as they are.
- End on the last concrete point. Do not add a closing summary.

Per rule:

- `em-dash`, `en-dash`: use a full stop, a comma, parentheses for a real aside, or a colon before a list. Ranges take "to" or a hyphen.
- `banned-words`: use the plain word (use, help, strong, explore) or replace the word with the concrete fact it stands for.
- `binary-contrast`: state the second half directly. `It's not X, it's Y` becomes `Y`.
- `throat-clearing`, `faux-insight`, `empty-phrase`, `rhetorical-setup`, `sycophancy`: delete the phrase and start with the point.
- `in-order-to`: write "to".
- `superficial-ing`: replace the trailing clause with what the fact lets the reader do, or delete it.
- `puffery`: state the fact. Drop "pivotal", "testament", "crucial role".
- `weasel`: name the source if the original has one; otherwise drop the attribution or the claim.
- `summary-ending`: delete the recap paragraph, or reduce it to the next action.
- `colon-reveal`: write one plain sentence.
- `negative-listing`: say what it is.
- `emoji-heading`: remove the emoji.
- `bold-sprinkle`: keep bold on one term at most.
- `fake-strong-verb`: use "is", or say what it does.
- `transition-opener`: join the sentences or drop the word.

| Rule | Severity | Why it reads as slop | Fix |
| --- | --- | --- | --- |
| `prose.en.em-dash` | error | Em dashes used as a rhythm crutch are the most common tell of machine-written prose. | Use a full stop, a comma, parentheses for a real aside, or a colon before a list. |
| `prose.en.en-dash` | error | En dashes in running text read as machine punctuation. | Numeric ranges take a hyphen or 'to'; elsewhere use a comma or a full stop. |
| `prose.en.banned-words` | warn | These words show up far more in model output than in human writing and carry little meaning. | Use the plain word (use, help, strong) or a concrete fact. |
| `prose.en.binary-contrast` | warn | Setting up a straw man to knock down is a stock rhetorical move of generated text. | State Y directly. |
| `prose.en.throat-clearing` | warn | Openers like this delay the point. | Delete the opener and start with the claim. |
| `prose.en.faux-insight` | warn | Casts the writer as the lone expert instead of making the claim. | Cut the setup; make the claim. |
| `prose.en.empty-phrase` | warn | Filler that delays the point. | Delete it and keep the rest of the sentence. |
| `prose.en.in-order-to` | info | Three words where one works. | Write 'to'. |
| `prose.en.superficial-ing` | warn | A trailing participle that claims meaning without showing it. | Say what the fact lets the reader do, or cut it. |
| `prose.en.puffery` | warn | Tells the reader something matters instead of showing why. | State the fact and let the reader judge. |
| `prose.en.weasel` | info | A claim with no source. | Name the source or cut the claim. |
| `prose.en.summary-ending` | warn | The reader was just there; a recap adds nothing. | End on the last concrete point or next step. |
| `prose.en.colon-reveal` | info | Fake drama: a label, a colon, then the point. | Write it as one plain sentence. |
| `prose.en.rhetorical-setup` | warn | A question or tease standing in for the point. | Make the point. |
| `prose.en.negative-listing` | warn | 'Not a X. Not a Y. A Z.' is a stock build-up. | Just say Z. |
| `prose.en.sycophancy` | warn | Chat-assistant filler left in the text. | Delete it. |
| `prose.en.emoji-heading` | warn | Decorative emoji in headings is a template look. | Remove the emoji. |
| `prose.en.bold-sprinkle` | info | Bold on many words in one paragraph stops meaning anything. | Keep bold for one term or none. |
| `prose.en.fake-strong-verb` | info | A dressed-up 'is'. | Use 'is', or say what it does. |
| `prose.en.transition-opener` | info | Additionally, Furthermore and Moreover stack sentences without connecting them. | Join the sentences or drop the word. |

## Pack prose-id

### Rewrite recipe: Indonesian prose

Rewrite only the spans `killslop check` flagged. Keep everything else byte for byte. Write the rewrite in Indonesian, in the register of the original (casual stays casual, formal stays formal).

- Keep the meaning. Never add a fact, number, name, source or example that is not in the original.
- Keep the writer's voice, including slang and code-switching that was already there.
- Keep code, inline code, URLs and quoted text exactly as they are.
- End on the last concrete point. Do not add a closing summary or "semoga bermanfaat".

Per rule:

- `em-dash`, `en-dash`: use a full stop or a comma. Ranges take "sampai" or a hyphen.
- `sycophancy`, `mari-kita`, `di-era`, `empty-phrase`, `filler`: delete the phrase and start with the point.
- `binary-contrast`: state the second half directly. "Ini bukan soal X, melainkan Y" becomes "Y".
- `summary-ending`: delete the recap paragraph, or reduce it to the next action.
- `puffery`: state the fact. Drop "peran penting", "tonggak", "bukti nyata".
- `stock-words`: use the plain word (penting, perlu, lengkap, naik banyak) or the number behind it.
- `superficial-analysis`: say what the fact lets the reader do, or cut the sentence.
- `weasel`: name the source and year if the original has them; otherwise drop the attribution.
- `transition-opener`: join the sentences or drop the word.
- `promo-words`: say what changed, with the number from the original if it has one; otherwise use the plain verb (ada, pakai, naik).
- `listicle-opener`: give the list directly.
- `emoji-heading`: remove the emoji.

| Rule | Severity | Why it reads as slop | Fix |
| --- | --- | --- | --- |
| `prose.id.em-dash` | error | Em dashes used as a rhythm crutch are the most common tell of machine-written prose. | Use a full stop, a comma, parentheses for a real aside, or a colon before a list. |
| `prose.id.en-dash` | error | En dashes in running text read as machine punctuation. | Numeric ranges take a hyphen or 'to'; elsewhere use a comma or a full stop. |
| `prose.id.sycophancy` | warn | Chat-assistant pleasantries left in the text. | Delete them. |
| `prose.id.mari-kita` | warn | A stock opener translated from `let's dive in`. | Start with the point. |
| `prose.id.di-era` | warn | A scene-setting opener that fits any topic. | Delete it and start with the fact. |
| `prose.id.binary-contrast` | info | A straw man set up to be knocked down. | State Y directly. |
| `prose.id.empty-phrase` | warn | Filler that delays the point. | Delete it and keep the rest of the sentence. |
| `prose.id.summary-ending` | warn | The reader was just there; a recap adds nothing. | End on the last concrete point or next step. |
| `prose.id.puffery` | warn | Tells the reader something matters instead of showing why. | State the fact. |
| `prose.id.stock-words` | warn | Loanwords that model output overuses and that say little. | Use the plain Indonesian word or the concrete fact. |
| `prose.id.superficial-analysis` | warn | Claims meaning without showing it. | Say what the fact lets the reader do, or cut it. |
| `prose.id.weasel` | info | A claim with no source. | Name the source or cut the claim. |
| `prose.id.transition-opener` | info | Stock transitions stack sentences without connecting them. | Join the sentences or drop the word. |
| `prose.id.filler` | info | Bureaucratic filler. | Delete it. |
| `prose.id.listicle-opener` | info | A listicle opener announcing a list instead of giving it. | Give the list. |
| `prose.id.promo-words` | info | Press-release words that sound like progress and carry no fact. | Say what changed, with the number if there is one. |
| `prose.id.emoji-heading` | warn | Decorative emoji in headings is a template look. | Remove the emoji. |

## Pack prose-zh

### Rewrite recipe: Chinese prose

Rewrite only the spans `killslop check` flagged. Keep everything else byte for byte. Write the rewrite in Chinese, in the script of the original (Simplified stays Simplified, Traditional stays Traditional) and in its register.

- Keep the meaning. Never add a fact, number, name, source or example that is not in the original.
- Keep the writer's voice and wording outside the flagged spans.
- Keep code, inline code, URLs and quoted text exactly as they are.
- End on the last concrete point. Do not add a closing summary or a 希望对你有帮助 line.

Per rule:

- `assistant-leftover`: delete the chat leftover (当然可以！, 这是一个很好的问题, 作为AI模型, 希望对你有帮助). The closing 希望…帮助 sentence has a fix when it ends its paragraph.
- `citation-artifact`: remove the `utm_source=chatgpt.com` parameter or the `turn0search0` style token. Both have a fix.
- `emoji-heading`: remove the emoji from the heading.
- `era-opener`: delete the 在当今…时代 or 在…飞速发展的今天 opener and start with the fact.
- `first-second-last`: keep 首先, 其次, 最后 only where the steps really happen in that order. Otherwise join the points into sentences.
- `not-but`: say the point directly. 不是X，而是Y becomes Y. Flagged when a text has at least 3 such frames and at least 4 per 1,000 words.
- `stock-phrase`: cut 值得注意的是, 综上所述, 总的来说 and the like, and keep the sentence after them. Flagged at 3 or more and 4 per 1,000 words.
- `inflated-significance`: replace 至关重要, 具有重要意义, 发挥关键作用, 开启新篇章 with the concrete effect from the original, or cut the claim. Flagged at 3 or more and 1.5 per 1,000 words.
- `connector-opener`: vary or drop the paragraph openers 此外, 然而, 因此, 与此同时, 另一方面, 总之. Flagged when at least 3 paragraphs open with one and they make up at least 40% of the paragraphs.
- `dash-density`: keep one dash where a real pause is meant and use a comma or full stop elsewhere. A run of 破折号 counts once. Flagged at 3 or more and 10.5 per 1,000 words.
- `bold-label`: write the points as sentences or a plain list without bold labels. Flagged at 3 or more bold labels with a colon and 4 per 1,000 words.

| Rule | Severity | Why it reads as slop | Fix |
| --- | --- | --- | --- |
| `prose.zh.assistant-leftover` | warn | Chat-assistant phrases left in the text. | Delete them. |
| `prose.zh.citation-artifact` | warn | Tracking tags and citation tokens a chatbot leaves when its answer is pasted. | Remove the parameter or the token. |
| `prose.zh.emoji-heading` | warn | Decorative emoji in headings is a template look. | Remove the emoji. |
| `prose.zh.era-opener` | info | A scene-setting opener that fits any topic. | Delete it and start with the fact. |
| `prose.zh.first-second-last` | info | A three-step scaffold that orders points without connecting them. | Keep the steps that are real steps; join the rest. |
| `prose.zh.not-but` | info | Frames each point against a claim nobody made. | Say the point directly. |
| `prose.zh.stock-phrase` | info | Stock transitions that announce a point instead of making it. | Cut the phrase and keep the sentence. |
| `prose.zh.inflated-significance` | info | Claims of importance with nothing behind them. | Name the concrete effect instead. |
| `prose.zh.connector-opener` | info | Paragraph after paragraph opens with the same kind of connector. | Vary the openers or drop them. |
| `prose.zh.dash-density` | info | Dashes used as a rhythm habit. | Keep one where a pause is meant; use a comma or full stop elsewhere. |
| `prose.zh.bold-label` | info | A bold label and a colon on every line turns prose into a slide. | Write the points as sentences or a plain list. |

## Pack prose-ja

### Rewrite recipe: Japanese prose

Rewrite only the spans `killslop check` flagged. Keep everything else byte for byte. Write the rewrite in Japanese, in the register of the original: です・ます stays です・ます, だ・である stays だ・である.

- Keep the meaning. Never add a fact, number, name, source or example that is not in the original.
- Keep the writer's voice and wording outside the flagged spans.
- Keep code, inline code, URLs and quoted text exactly as they are.
- End on the last concrete point. Do not add a closing summary or a 参考になれば幸いです line.

Per rule:

- `assistant-leftover`: delete the chat leftover (もちろんです！, 素晴らしい質問ですね, AI言語モデルとして, 私の知識は…時点).
- `helpful-closer`: end on the last real point instead of 参考になれば幸いです or ご不明な点があれば. Keep it if the writer would say it.
- `citation-artifact`: remove the `utm_source=chatgpt.com` parameter or the `turn0search0` style token. Both have a fix.
- `emoji-heading`: remove the emoji from the heading.
- `seo-closer`: end the post on the last real point instead of いかがでしたか.
- `first-second-last`: keep まず, 次に, 最後に only where the steps really happen in that order. Otherwise join the points into sentences.
- `era-opener`: delete the 現代社会において or 近年…が注目を集めています opener and start with the fact.
- `stock-phrase`: cut と言えるでしょう, 重要なのは, 注目すべきは, 結論として and the like, and keep the claim. Flagged at 3 or more and at least 4 per 1,000 words, both required.
- `inflated-significance`: replace 重要な役割を果たす, 欠かせない存在, 大きな可能性を秘めている with the concrete effect from the original, or cut the claim. Flagged at 3 or more and at least 4 per 1,000 words, both required.
- `not-but`: say the point directly. 単なるXではなくY and XではなくYこそ become Y. Flagged at 3 or more such frames and at least 4 per 1,000 words, both required.
- `connector-opener`: vary or drop the paragraph openers さらに, 加えて, 一方で, そのため, 結論として, 総じて, また、. Flagged when at least 3 paragraphs open with one and they make up at least 40% of the paragraphs.
- `ending-repeat`: merge or reorder sentences so the endings vary, for example join two です。 sentences with が or て. Flagged when 4 or more sentences in a row in one paragraph end with the same last 5 characters before the stop.
- `dash-density`: keep one ―― where a real pause is meant and use 、 or 。 elsewhere. A run of dashes counts once. Flagged at 3 or more and at least 4 per 1,000 words, both required.
- `bold-label`: write the points as sentences or a plain list without bold labels. Flagged at 3 or more bold labels with a colon and at least 4 per 1,000 words, both required.

| Rule | Severity | Why it reads as slop | Fix |
| --- | --- | --- | --- |
| `prose.ja.assistant-leftover` | warn | Chat-assistant phrases left in the text. | Delete them. |
| `prose.ja.helpful-closer` | info | A courtesy closer that AI ends almost every answer with. | End on the last real point, or keep it if you would say it yourself. |
| `prose.ja.citation-artifact` | warn | Tracking tags and citation tokens a chatbot leaves when its answer is pasted. | Remove the parameter or the token. |
| `prose.ja.emoji-heading` | warn | Decorative emoji in headings is a template look. | Remove the emoji. |
| `prose.ja.seo-closer` | info | The SEO-blog sign-off question that adds nothing. | End the post on the last real point. |
| `prose.ja.first-second-last` | info | A three-step scaffold that orders points without connecting them. | Keep the steps that are real steps; join the rest. |
| `prose.ja.era-opener` | info | A scene-setting opener that fits any topic. | Delete it and start with the fact. |
| `prose.ja.stock-phrase` | info | Stock phrases that announce a point instead of making it. | Cut the phrase and keep the claim. |
| `prose.ja.inflated-significance` | info | Claims of importance with nothing behind them. | Name the concrete effect instead. |
| `prose.ja.not-but` | info | Frames each point against a claim nobody made. | Say the point directly. |
| `prose.ja.connector-opener` | info | Paragraph after paragraph opens with the same kind of connector. | Vary the openers or drop them. |
| `prose.ja.ending-repeat` | info | Four or more sentences in a row end the same way. | Merge or reorder sentences so the endings vary. |
| `prose.ja.dash-density` | info | Dashes used as a rhythm habit. | Keep one where a pause is meant; use 、 or 。 elsewhere. |
| `prose.ja.bold-label` | info | A bold label and a colon on every line turns prose into a slide. | Write the points as sentences or a plain list. |

## Pack commit

### Rewrite recipe: commit messages and PR bodies

Rewrite only what `killslop check` flagged. Never rewrite git history: print the improved message, or edit the PR body when asked.

- Subject: under 72 characters, imperative ("Fix", "Add"), no trailing period, says what changed and where.
- Body: why the change was needed, then anything a reviewer must know (risk, migration, what was tested). Short is better.
- Never add claims about testing, numbers or impact that are not in the original or the diff.
- Keep issue references, trailers (Co-authored-by, Signed-off-by) and code exactly as they are.

Per rule:

- `subject-length`: shorten; move detail to the body.
- `subject-period`: drop the period.
- `generic-subject`: name the change: "Fix login redirect loop", not "fix bug".
- `restates-diff`: replace "This commit adds X" with why X was needed.
- `summary-section`, `key-changes`: drop the template headings; keep a plain list if it helps.
- `emoji-bullets`: plain list items.
- `filler-adjectives`: say what it does instead of praising it.
- `hedging`: say what was verified, or say plainly it was not.
- `empty-section`: delete the section.
- `prose.en.*`: as in the English prose recipe.

| Rule | Severity | Why it reads as slop | Fix |
| --- | --- | --- | --- |
| `prose.en.em-dash` | error | Em dashes used as a rhythm crutch are the most common tell of machine-written prose. | Use a full stop, a comma, parentheses for a real aside, or a colon before a list. |
| `prose.en.en-dash` | error | En dashes in running text read as machine punctuation. | Numeric ranges take a hyphen or 'to'; elsewhere use a comma or a full stop. |
| `prose.en.banned-words` | warn | These words show up far more in model output than in human writing and carry little meaning. | Use the plain word (use, help, strong) or a concrete fact. |
| `commit.subject-length` | warn | Long subjects get cut off in git log, GitHub and email. | Keep the subject under 72 characters; move detail to the body. |
| `commit.subject-period` | info | A subject is a title, not a sentence. | Drop the period. |
| `commit.generic-subject` | warn | A subject like 'Update' says nothing a reader of git log can use. | Say what changed and where: 'Fix login redirect loop'. |
| `commit.restates-diff` | warn | The diff already says what was added; the message should say why. | Replace it with the reason for the change. |
| `commit.summary-section` | warn | A Summary heading followed by Changes repeats itself; so does 'In summary'. | Drop the summary and keep the reason and the changes. |
| `commit.key-changes` | warn | A template heading generated text adds by default. | List the changes without the label, or drop the list. |
| `commit.emoji-bullets` | warn | Emoji bullets are a generated-PR look. | Use plain list items. |
| `commit.filler-adjectives` | warn | Adjectives that praise the change instead of describing it. | Say what it does, with a number if there is one. |
| `commit.hedging` | info | Stacked hedges hide whether the fix was verified. | Say what was tested, or say plainly it was not. |
| `commit.empty-section` | warn | A heading with 'None' or 'N/A' under it is template filler. | Delete the section. |

## Pack pr

### Rewrite recipe: commit messages and PR bodies

Rewrite only what `killslop check` flagged. Never rewrite git history: print the improved message, or edit the PR body when asked.

- Subject: under 72 characters, imperative ("Fix", "Add"), no trailing period, says what changed and where.
- Body: why the change was needed, then anything a reviewer must know (risk, migration, what was tested). Short is better.
- Never add claims about testing, numbers or impact that are not in the original or the diff.
- Keep issue references, trailers (Co-authored-by, Signed-off-by) and code exactly as they are.

Per rule:

- `subject-length`: shorten; move detail to the body.
- `subject-period`: drop the period.
- `generic-subject`: name the change: "Fix login redirect loop", not "fix bug".
- `restates-diff`: replace "This commit adds X" with why X was needed.
- `summary-section`, `key-changes`: drop the template headings; keep a plain list if it helps.
- `emoji-bullets`: plain list items.
- `filler-adjectives`: say what it does instead of praising it.
- `hedging`: say what was verified, or say plainly it was not.
- `empty-section`: delete the section.
- `prose.en.*`: as in the English prose recipe.

| Rule | Severity | Why it reads as slop | Fix |
| --- | --- | --- | --- |
| `prose.en.em-dash` | error | Em dashes used as a rhythm crutch are the most common tell of machine-written prose. | Use a full stop, a comma, parentheses for a real aside, or a colon before a list. |
| `prose.en.en-dash` | error | En dashes in running text read as machine punctuation. | Numeric ranges take a hyphen or 'to'; elsewhere use a comma or a full stop. |
| `prose.en.banned-words` | warn | These words show up far more in model output than in human writing and carry little meaning. | Use the plain word (use, help, strong) or a concrete fact. |
| `commit.restates-diff` | warn | The diff already says what was added; the message should say why. | Replace it with the reason for the change. |
| `commit.summary-section` | warn | A Summary heading followed by Changes repeats itself; so does 'In summary'. | Drop the summary and keep the reason and the changes. |
| `commit.key-changes` | warn | A template heading generated text adds by default. | List the changes without the label, or drop the list. |
| `commit.emoji-bullets` | warn | Emoji bullets are a generated-PR look. | Use plain list items. |
| `commit.filler-adjectives` | warn | Adjectives that praise the change instead of describing it. | Say what it does, with a number if there is one. |
| `commit.hedging` | info | Stacked hedges hide whether the fix was verified. | Say what was tested, or say plainly it was not. |
| `commit.empty-section` | warn | A heading with 'None' or 'N/A' under it is template filler. | Delete the section. |

## Pack code

### Rewrite recipe: source code comments

Rewrite only the comments and leftovers that `killslop check` flagged. Leave the code alone unless the rule below says to change it, and then change only the flagged lines.

- A good comment says why the code is the way it is: a constraint, a bug it works around, a reason a simpler version fails. Delete a comment that only says what the next line does.
- Keep license headers, tool directives (`//go:`, `// eslint-`, `# shellcheck`, `@ts-` comments) and doc comments that describe an API.
- Run `killslop fix --write <file>` first. It deletes banners and end markers and replaces dashes in comments, and it never touches code or strings.

Per rule:

- `placeholder`: the code is missing. Write it if the task asked for it. If not, tell the user what is missing and where; never leave the placeholder in.
- `todo-macro`: implement the function, or return an error the caller can handle.
- `change-narration`: replace the story of the edit with the reason the code exists, or delete it. The history belongs in the commit message.
- `restating-comment`: delete it, or replace it with why the line is there.
- `assistant-voice`, `assistant-signoff`: rewrite as a plain statement about the code, or delete. Drop sign-offs such as "Hope this helps" entirely.
- `dash`: use a comma, a full stop or parentheses.
- `banner`, `end-marker`, `empty-label`: delete. A label is fine only when it says something the code does not.
- `step-narration`: delete the numbers. Keep a step comment only if it says why that step is needed.
- `vague-todo`: name the task ("TODO: retry on 503 once the client supports backoff"), or delete it.
- `emoji-comment`: remove the emoji.
- `debug-leftover`: delete the line. `debug-output`: delete it, or keep it when printing is the program's job.
- `swallowed-error`: handle the error, return it to the caller, or leave a comment inside the empty block that says why ignoring it is safe.
- `emoji-output`: print words, for example `done` or `failed`.
- `tf-restating-description`: say what the value is for and its constraints (allowed values, units, format).
- `ts-escape-hatch`: fix the type, or add a comment on why the checker is wrong here.

| Rule | Severity | Why it reads as slop | Fix |
| --- | --- | --- | --- |
| `code.placeholder` | error | A comment standing in for code means the code was never written or was cut out. | Write the missing code, or tell the user it is missing. |
| `code.todo-macro` | warn | todo!() panics at run time; outside tests it marks code that was never written. | Write the code, or return an error the caller can handle. |
| `code.change-narration` | info | A comment that tells the story of the change is stale the moment the change lands. | Say why the code exists, or delete the comment; the history belongs in the commit. |
| `code.assistant-voice` | info | Comments that talk to the reader like a chat reply add words and no facts. | State the fact plainly, or delete the comment. |
| `code.assistant-signoff` | warn | Phrases like `hope this helps` or `as you can see` belong to a chat reply; human code comments do not use them. | Delete the phrase; keep only the fact the comment needs. |
| `code.dash` | warn | Em and en dashes in comments read as machine punctuation. | Use a full stop or a comma; numeric ranges take a hyphen. |
| `code.banner` | info | Banners of = or - split a file by hand; the editor's outline already shows its structure. | Delete the banner, or move the section into its own file. |
| `code.end-marker` | info | Markers like `// end if` repeat what the closing brace and the indentation already show. | Delete the marker; if the block is too long to follow, split it. |
| `code.empty-label` | info | A label like `// Main logic` names a section without saying anything about it. | Delete it, or say what the code below is for. |
| `code.step-narration` | info | `Step 1`, `Step 2` comments narrate the code line by line instead of saying why it is shaped this way. | Delete the step labels; keep only a reason the code cannot show. |
| `code.vague-todo` | info | A TODO that says only `improve this` or `later` gives the next reader nothing to act on. | Say what is missing and when it matters, link an issue, or do it now. |
| `code.emoji-comment` | info | Emoji in code comments are decoration that tools and greps trip over. | Delete the emoji; keep the words. |
| `code.restating-comment` | warn | A comment that says what the next line says in words adds reading time and goes stale. | Delete it, or say why the line is there. |
| `code.debug-leftover` | warn | Debugger statements and dump calls are for the session that wrote them, not for the code that ships. | Delete the line, or replace it with the project's logger at the right level. |
| `code.debug-output` | info | A plain console.log, a DEBUG print or set -x is often a leftover from finding a bug, though real programs print too. | Keep it if the program means to print this; otherwise delete it or use the logger. |
| `code.swallowed-error` | info | An empty catch or a discarded error hides the failure; the next bug report starts with no trace. | Handle the error, return it, or log it; if dropping it is right, say why in a comment inside the body. |
| `code.emoji-output` | warn | Emoji in program output is decoration; it breaks on plain terminals and in logs, and reads as generated. | Print words: `done`, `failed`, or a plain status prefix. |
| `code.tf-restating-description` | warn | A description that only spells out the variable name tells the reader nothing the name did not. | Say what the value is for, what it affects, or which values are valid. |
| `code.ts-escape-hatch` | info | @ts-ignore, @ts-nocheck and `as any` switch off the checks TypeScript is there for. | Fix the type, narrow it, or use @ts-expect-error with the reason. |

## Pack ui

### Rewrite recipe: web UI

The `ui` pack reads CSS, Tailwind classes and markup (HTML, JSX, TSX, Vue, Svelte, Astro) for the default look of generated landing pages. Each rule is `info`: a stock template can use any one of them. `ui.cluster` is the `warn` that matters, and it fires when one file stacks four or more of these patterns, at least one of them a strong one. Clear the cluster by removing patterns until it goes.

- Remove the flagged pattern. Do not swap one stock look for another: a purple gradient turned teal, or glass cards turned into glow cards, is the same page.
- Take colour and type from the product's own brand or content: its logo, its photos, the trade it serves. If the brand has no colours yet, use one ink and one accent, and ask the user before inventing a palette.
- Keep the layout, the copy and the links. The recipe changes how the page looks; what it says and where things sit stay the same.
- Keep accessibility: text contrast at WCAG AA or better, a visible focus style, real text in buttons and links, `alt` text on images.
- When the page needs a look of its own and not only the patterns removed, follow the `no-template-ui` skill if it is installed.

Per rule:

- `purple-gradient`: a flat fill in the brand colour, or a gradient between two tones of it on one element at most.
- `gradient-text`: solid text in the ink colour; mark emphasis with weight or size.
- `glow-shadow`: a neutral shadow, a border, or nothing.
- `cream-terracotta`: the brand's own colours. Do not keep cream and swap only the accent.
- `middle-dot-meta`: a sentence, commas, or a real list.
- `spaced-dash-label`: drop the dash and keep the label, or write a sentence.
- `glass-stack`: solid panels; keep blur for one element that floats over an image.
- `eyebrow-caps`: drop the label, or set it in normal case under the heading's own weight.
- `hero-pill`: plain text or a link line above or below the heading, without the rounded border.
- `arrow-buttons`: one primary action; the others become plain links without arrows.
- `icon-card-grid`, `uniform-card-kit`: a list, a table, or cards that differ by content; drop icons that only decorate.
- `emoji-icons`: an SVG icon from the product's set, or no icon.
- `stat-banner`: keep a source the page already gives; otherwise drop the numbers you cannot back up, or ask the user.
- `fake-terminal`: show the real output as a code block, without the three dots.
- `placeholder-people`: real names and quotes with permission, or remove the testimonial.
- `sparkle-icons`: icons that show the feature, or none.

Then run `check` again on the source until `ui.cluster` is gone, and `killslop shot before.html after.html` to compare the two renders and their text contrast.

| Rule | Severity | Why it reads as slop | Fix |
| --- | --- | --- | --- |
| `ui.purple-gradient` | info | A purple, violet or indigo gradient into pink, blue or cyan is the most repeated default treatment on landing pages. | Use the brand's own colour as a flat fill, or a gradient between two tones of it; keep gradients for one deliberate spot. |
| `ui.gradient-text` | info | Text clipped to a gradient background is a stock hero treatment, and it lowers contrast at the gradient's light end. | Set the heading in one solid colour; carry emphasis with weight, size or a single accent word. |
| `ui.glow-shadow` | info | A saturated shadow with no offset reads as a neon glow, a default decoration on cards and buttons. | Use a neutral shadow with a small downward offset to show elevation, or a border; keep any glow for one focal element. |
| `ui.cream-terracotta` | info | A warm cream ground with a terracotta or clay accent is the 2026 default palette that vendor design guidance names. | Pick the palette from the subject (its materials, photos or existing brand) and move away from the stock warm pair. |
| `ui.middle-dot-meta` | info | Three or more items joined with spaced middle dots ('A · B · C') is template chrome that vendor design guidance names. | Give each item its own element with a label, or keep the one item the reader needs; use a list where order matters. |
| `ui.spaced-dash-label` | info | A label built as 'WORD, spaced dash, fragment' is template chrome that vendor design guidance names. | Write the label as a short sentence, or split it into a small heading and a line of text. |
| `ui.emoji-icons` | info | An emoji in front of every heading, list item, nav link or button stands in for an icon set and renders differently on every platform. | Use one icon set drawn for the interface, or drop the icon when the text already says it. |
| `ui.placeholder-people` | info | Stock demo names and 555 numbers left in shipped UI tell the reader the content is filler. | Use the real content, or a placeholder that clearly reads as one (a grey block, 'Your name'), and keep demo data in stories and fixtures. |
| `ui.glass-stack` | info | Three or more blurred, see-through panels on one page is the stock glassmorphism look, and text on them loses contrast. | Keep the blur for one layer that floats over content, such as a sticky nav, and give the other panels solid backgrounds. |
| `ui.eyebrow-caps` | info | A tiny, letter-spaced, uppercase label above every section heading is a template habit; it repeats the heading and adds noise. | Drop the label and let the heading carry the section, or fold the label's words into the heading. |
| `ui.hero-pill` | info | A small rounded, bordered badge right above the main heading ('New', 'v2 is out') is the default hero opener. | Put real news in the heading or the line under it, or drop the badge when there is no news. |
| `ui.arrow-buttons` | info | Ending every button and link with an arrow makes them all look equally urgent, so none stands out. | Keep an arrow on the one link that leads somewhere new, and let the other labels name the action on their own. |
| `ui.icon-card-grid` | info | Three or six identical cards, each an icon, a title and a line, is the stock feature section and says little about the product. | Show the features at work (a screenshot, an example, a number), or vary the layout so the most important one leads. |
| `ui.uniform-card-kit` | info | A row of cards that all share the same large radius and soft shadow is the default card kit; nothing in it is ranked. | Let the content set the shape: a list, a table or one featured item, and keep shadows for things that really float. |
| `ui.stat-banner` | info | Three or four big numbers with short labels ('10K+ users', '99.9% uptime') is the stock social-proof band, and readers skim past it. | Keep the one number that matters and say where it comes from, or show a customer and what changed for them. |
| `ui.fake-terminal` | info | Red, yellow and green dots drawn on a box to fake a macOS window frame is a stock hero prop. | Show the real output plainly in a code block, or use a real screenshot of the tool. |
| `ui.sparkle-icons` | info | Sparkles, lightning bolts, rockets, robots and wands used as feature icons are the stock set; they say 'magic' instead of what the feature does. | Pick icons that show the feature itself, or drop the icons and let the text speak. |
| `ui.cluster` | warn | One stock pattern is a choice; four or more together, with a gradient, glow or stock palette among them, make the page look like every template. | Keep the one or two patterns that serve this page and replace the rest with choices taken from the product: its colours, its content, its real numbers. |
