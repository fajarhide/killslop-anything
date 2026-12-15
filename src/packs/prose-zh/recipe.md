# Rewrite recipe: Chinese prose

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
