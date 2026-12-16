import type { Pack } from "./core/types";

// AGENTS.md has no recipes of its own, so it points at the skill for them.
const loop = (recipes: string) => `1. Run \`npx killslop-anything check --json <file>\` (or pipe text with \`-\`). For a commit message use \`--pack commit\`, for a PR body \`--pack pr\`, and for the last commit \`--git HEAD\`.
2. Rewrite only the flagged spans, following the recipe for that pack ${recipes}. Keep the meaning and the writer's voice. Keep code, inline code, URLs and quotes byte for byte. Never add facts, numbers or sources.
3. Run \`check\` again on the result. Repeat until no \`error\` findings are left and the warnings that remain are ones the writer would keep.
4. Show the before and after: save both versions and run \`npx killslop-anything diff <before> <after>\`. Its last line is the score change, for example \`score 72 -> 8 (9 findings fixed)\`.
5. Safe mechanical fixes (dashes, \`utilize\`, \`in order to\`) can be applied with \`npx killslop-anything fix --write <file>\`.

Never rewrite git history. For a commit, print the improved message and let the user amend it.`;

function demote(md: string): string {
  return md.trim().replace(/^# (.*)$/m, "### $1");
}

function ruleTable(p: Pack): string {
  const rows = p.rules.map((r) => `| \`${r.id}\` | ${r.severity} | ${r.why} | ${r.howToFix} |`);
  return ["| Rule | Severity | Why it reads as slop | Fix |", "| --- | --- | --- | --- |", ...rows].join("\n");
}

export function buildSkill(packs: Pack[]): { skill: string; agents: string } {
  const skill = `---
name: killslop
description: Find and fix AI slop in English, Indonesian, Chinese or Japanese prose, commit messages, PR bodies, source code comments and web UI (CSS, Tailwind classes, markup), then show a before and after with a score. Use when asked to unslop, de-AI, clean up or tighten a draft, README, commit message, PR description, code comments or a generic-looking page, or to check whether text, code or UI reads as AI-written.
---

# killslop

Deterministic rules find the slop; you rewrite the flagged spans. The CLI never calls a model.

## Loop

${loop("below")}

## Packs

${packs.map((p) => `- \`${p.id}\`: ${p.name}`).join("\n")}

The CLI picks the packs for each input: \`--pack\` wins and gives one, git messages get \`commit\`, UI files (.css .scss .html .htm .vue .svelte .astro) get \`ui\`, .jsx and .tsx get both \`code\` and \`ui\` with one result per pack, source files get \`code\` by extension (Go, Rust, PHP, JavaScript, TypeScript, shell, Terraform; use \`--lang\` for stdin), other text gets \`prose-en\`, \`prose-id\`, \`prose-zh\` or \`prose-ja\` by language.

${packs.map((p) => `## Pack ${p.id}\n\n${demote(p.recipe)}\n\n${ruleTable(p)}`).join("\n\n")}
`;
  const agents = `# killslop-anything

Use these steps when asked to clean up AI-sounding prose, a commit message, a PR body, code comments or a generic-looking web page in this repo or any other.

${loop("in `skill/killslop/SKILL.md`")}

List every rule with \`npx killslop-anything rules\`, or one pack with \`--pack <id>\` (${packs.map((p) => p.id).join(", ")}).

Inside a checkout of this repo, \`npx killslop-anything\` (or \`@<version>\` equal to the checkout's version) runs the checkout itself, not the npm package, and fails with \`killslop: command not found\` until it is built. There, run \`bun run build\` and use \`node dist/cli.js\` instead.
`;
  return { skill, agents };
}
