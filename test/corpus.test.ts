import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { choosePack } from "../src/core/choose";
import { check } from "../src/core/run";
import { loadText } from "../src/loaders/text";

const ROOT = join(import.meta.dir, "corpus/clean");
const PACK: Record<string, string> = { en: "prose-en", id: "prose-id", commit: "commit" };

for (const dir of Object.keys(PACK)) {
  for (const f of readdirSync(join(ROOT, dir))) {
    test(`clean corpus ${dir}/${f} has no error or warn findings`, () => {
      const path = join(ROOT, dir, f);
      const kind = dir === "commit" ? "git-message" : "text";
      const input = loadText({ path, text: readFileSync(path, "utf8"), kind });
      const pack = choosePack(input, {});
      expect(pack.id).toBe(PACK[dir]);
      const bad = check(input, [pack]).filter((x) => x.severity !== "info").map((x) => `${x.ruleId} ${JSON.stringify(x.match)}`);
      expect(bad).toEqual([]);
    });
  }
}

test("corpus sizes meet the release bar", () => {
  expect(readdirSync(join(ROOT, "en")).length).toBeGreaterThanOrEqual(10);
  expect(readdirSync(join(ROOT, "id")).length).toBeGreaterThanOrEqual(10);
  expect(readdirSync(join(ROOT, "commit")).length).toBeGreaterThanOrEqual(20);
});
