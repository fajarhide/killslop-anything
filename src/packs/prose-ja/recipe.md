# Rewrite recipe: Japanese prose

Rewrite only the spans `killslop check` flagged. Keep everything else byte for byte. Write the rewrite in Japanese, in the register of the original.

- Keep the meaning. Never add a fact, number, name, source or example that is not in the original.
- Keep code, inline code, URLs and quoted text exactly as they are.

Per rule:

- `assistant-leftover`: delete the chat leftover (もちろんです！, 素晴らしい質問ですね, AI言語モデルとして, 私の知識は…時点).
- `helpful-closer`: end on the last real point instead of 参考になれば幸いです or ご不明な点があれば. Keep it if the writer would say it.
- `citation-artifact`: remove the `utm_source=chatgpt.com` parameter or the `turn0search0` style token. Both have a fix.
- `emoji-heading`: remove the emoji from the heading.
- `seo-closer`: end the post on the last real point instead of いかがでしたか.
- `first-second-last`: keep まず, 次に, 最後に only where the steps really happen in that order. Otherwise join the points into sentences.
- `era-opener`: delete the 現代社会において or 近年…が注目を集めています opener and start with the fact.
