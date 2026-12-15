import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { packs } from "../src/packs";
import { buildSkill } from "../src/skill";

const root = join(import.meta.dir, "..");
const { skill, agents } = buildSkill(packs);
writeFileSync(join(root, "skill/killslop/SKILL.md"), skill);
writeFileSync(join(root, "AGENTS.md"), agents);
console.log("wrote skill/killslop/SKILL.md and AGENTS.md");
