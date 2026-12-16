# killslop-anything

Use these steps when asked to clean up AI-sounding prose, a commit message, a PR body, code comments or a generic-looking web page in this repo or any other.

1. Run `npx killslop-anything check --json <file>` (or pipe text with `-`). For a commit message use `--pack commit`, for a PR body `--pack pr`, and for the last commit `--git HEAD`.
2. Rewrite only the flagged spans, following the recipe for that pack in `skill/killslop/SKILL.md`. Keep the meaning and the writer's voice. Keep code, inline code, URLs and quotes byte for byte. Never add facts, numbers or sources.
3. Run `check` again on the result. Repeat until no `error` findings are left and the warnings that remain are ones the writer would keep.
4. Show the before and after: save both versions and run `npx killslop-anything diff <before> <after>`. Its last line is the score change, for example `score 72 -> 8 (9 findings fixed)`.
5. Safe mechanical fixes (dashes, `utilize`, `in order to`) can be applied with `npx killslop-anything fix --write <file>`.

Never rewrite git history. For a commit, print the improved message and let the user amend it.

List every rule with `npx killslop-anything rules`, or one pack with `--pack <id>` (prose-en, prose-id, prose-zh, prose-ja, commit, pr, code, ui).

Inside a checkout of this repo, `npx killslop-anything` (or `@<version>` equal to the checkout's version) runs the checkout itself, not the npm package, and fails with `killslop: command not found` until it is built. There, run `bun run build` and use `node dist/cli.js` instead.
