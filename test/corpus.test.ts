import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { choosePack } from "../src/core/choose";
import { check } from "../src/core/run";
import { loadText } from "../src/loaders/text";

const ROOT = join(import.meta.dir, "corpus/clean");
const PACK: Record<string, string> = { en: "prose-en", id: "prose-id", commit: "commit", zh: "prose-zh" };
const ZH_DENSITY = ["not-but", "stock-phrase", "inflated-significance", "connector-opener", "dash-density", "bold-label"].map((r) => `prose.zh.${r}`);

for (const dir of Object.keys(PACK)) {
  for (const f of readdirSync(join(ROOT, dir))) {
    if (f === "SOURCES.md") continue;
    test(`clean corpus ${dir}/${f} has no error or warn findings`, () => {
      const path = join(ROOT, dir, f);
      const kind = dir === "commit" ? "git-message" : "text";
      const input = loadText({ path, text: readFileSync(path, "utf8"), kind });
      const pack = choosePack(input, {});
      expect(pack.id).toBe(PACK[dir]);
      const bad = check(input, [pack]).filter((x) => x.severity !== "info").map((x) => `${x.ruleId} ${JSON.stringify(x.match)}`);
      expect(bad).toEqual([]);
    });
    if (dir === "zh")
      test(`clean corpus zh/${f} has no density findings`, () => {
        const path = join(ROOT, dir, f);
        const input = loadText({ path, text: readFileSync(path, "utf8"), kind: "text" });
        const hits = check(input, [choosePack(input, {})]).filter((x) => ZH_DENSITY.includes(x.ruleId)).map((x) => `${x.ruleId} ${JSON.stringify(x.match)}`);
        expect(hits).toEqual([]);
      });
  }
}

const LANGS = ["go", "rust", "php", "js", "ts", "sh", "tf"];
PACK.code = "code";

for (const lang of LANGS) {
  for (const f of readdirSync(join(ROOT, "code", lang))) {
    test(`clean corpus code/${lang}/${f} has no error or warn findings`, () => {
      const path = join(ROOT, "code", lang, f);
      // No kind: the extension picks the language.
      const input = loadText({ path, text: readFileSync(path, "utf8") });
      const pack = choosePack(input, {});
      expect(pack.id).toBe(PACK.code);
      const bad = check(input, [pack]).filter((x) => x.severity !== "info").map((x) => `${x.ruleId} ${JSON.stringify(x.match)}`);
      expect(bad).toEqual([]);
    });
  }
}

test("corpus sizes meet the release bar", () => {
  expect(readdirSync(join(ROOT, "en")).length).toBeGreaterThanOrEqual(10);
  expect(readdirSync(join(ROOT, "id")).length).toBeGreaterThanOrEqual(10);
  expect(readdirSync(join(ROOT, "commit")).length).toBeGreaterThanOrEqual(20);
  expect(readdirSync(join(ROOT, "zh")).filter((f) => f.endsWith(".md") && f !== "SOURCES.md").length).toBeGreaterThanOrEqual(20);
  for (const lang of LANGS) expect(readdirSync(join(ROOT, "code", lang)).length).toBeGreaterThanOrEqual(10);
});
