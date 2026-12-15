# Rewrite recipe: Japanese prose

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
