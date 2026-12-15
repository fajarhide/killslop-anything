import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildSkill } from "../src/skill";
import { packs } from "../src/packs";

const ROOT = join(import.meta.dir, "..");

test("skill and AGENTS.md name every rule id", () => {
  const { skill, agents } = buildSkill(packs);
  for (const p of packs) for (const r of p.rules) expect(skill).toContain(r.id);
  expect(agents).toContain("npx killslop-anything rules");
});

test("output is deterministic", () => {
  expect(buildSkill(packs)).toEqual(buildSkill(packs));
});

test("committed files match fresh output (run bun run build:skill)", () => {
  const { skill, agents } = buildSkill(packs);
  expect(readFileSync(join(ROOT, "skill/killslop/SKILL.md"), "utf8")).toBe(skill);
  expect(readFileSync(join(ROOT, "AGENTS.md"), "utf8")).toBe(agents);
});

test("output has no em or en dash", () => {
  const { skill, agents } = buildSkill(packs);
  expect(skill + agents).not.toMatch(/[\u2013\u2014]/);
});

test("skill has frontmatter with name killslop", () => {
  expect(buildSkill(packs).skill).toMatch(/^---\nname: killslop\ndescription: .+\n---\n/);
});
