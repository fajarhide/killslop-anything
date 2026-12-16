import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { applyFixes } from "../../src/core/fix";
import type { Pack, Rule } from "../../src/core/types";
import { loadText } from "../../src/loaders/text";
import { packs } from "../../src/packs";

const PACKS_DIR = join(import.meta.dir, "../../src/packs");

// A rule shared by several packs keeps its fixtures in the pack that defines it.
function fixtureDir(ruleId: string): string | undefined {
  for (const p of readdirSync(PACKS_DIR)) {
    const d = join(PACKS_DIR, p, "fixtures", ruleId);
    if (existsSync(d)) return d;
  }
}

function load(pack: Pack, dir: string, file: string) {
  // Source fixtures get their language from the file extension.
  const kind = pack.inputKinds.includes("source") ? undefined : pack.inputKinds.includes("text") ? "text" : "git-message";
  // ui fixtures load under their bare name: ui.placeholder-people skips any path under a fixtures directory.
  const path = pack.id === "ui" ? file : join(dir, file);
  return loadText({ path, text: readFileSync(join(dir, file), "utf8"), kind });
}

const seen = new Set<string>();
for (const pack of packs) {
  describe(`pack ${pack.id}`, () => {
    for (const rule of pack.rules as Rule[]) {
      if (seen.has(rule.id)) continue;
      seen.add(rule.id);
      test(`${rule.id} fixtures`, () => {
        const dir = fixtureDir(rule.id);
        expect(dir, `missing fixtures/${rule.id}`).toBeDefined();
        const files = readdirSync(dir!);
        const flags = files.filter((f) => f.startsWith("flag") && !f.includes(".fixed."));
        const cleans = files.filter((f) => f.startsWith("clean"));
        expect(flags.length, `${rule.id}: no flag fixture`).toBeGreaterThan(0);
        expect(cleans.length, `${rule.id}: no clean fixture`).toBeGreaterThan(0);
        for (const f of flags) {
          const input = load(pack, dir!, f);
          const found = rule.detect(input);
          expect(found.length, `${rule.id}: ${f} should be flagged`).toBeGreaterThan(0);
          const fixedName = f.replace(/(\.\w+)$/, ".fixed$1");
          if (files.includes(fixedName)) {
            const want = readFileSync(join(dir!, fixedName), "utf8");
            expect(applyFixes(input.text, found).text, `${rule.id}: ${fixedName}`).toBe(want);
          } else {
            expect(found.some((x) => x.fix), `${rule.id}: ${f} has fixes but no ${fixedName}`).toBe(false);
          }
        }
        for (const f of cleans) {
          const found = rule.detect(load(pack, dir!, f));
          expect(found.map((x) => x.match), `${rule.id}: ${f} should be clean`).toEqual([]);
        }
      });
    }
  });
}

test("registry has packs", () => {
  expect(packs.length).toBeGreaterThan(0);
});
