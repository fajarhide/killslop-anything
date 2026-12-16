import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { choosePacks } from "../src/core/choose";
import { check } from "../src/core/run";
import { score } from "../src/core/score";
import { loadText } from "../src/loaders/text";

const ROOT = join(import.meta.dir, "corpus/clean");
const PACK: Record<string, string> = { en: "prose-en", id: "prose-id", commit: "commit", zh: "prose-zh", ja: "prose-ja" };

for (const dir of Object.keys(PACK)) {
  for (const f of readdirSync(join(ROOT, dir))) {
    if (f === "SOURCES.md") continue;
    test(`clean corpus ${dir}/${f} has no error or warn findings`, () => {
      const path = join(ROOT, dir, f);
      const kind = dir === "commit" ? "git-message" : "text";
      const input = loadText({ path, text: readFileSync(path, "utf8"), kind });
      const pack = choosePacks(input, {})[0];
      expect(pack.id).toBe(PACK[dir]);
      const bad = check(input, [pack]).filter((x) => x.severity !== "info").map((x) => `${x.ruleId} ${JSON.stringify(x.match)}`);
      expect(bad).toEqual([]);
    });
    // Chinese and Japanese have no other clean check, so every rule, info included, must stay silent.
    if (dir === "zh" || dir === "ja")
      test(`clean corpus ${dir}/${f} has no findings at all`, () => {
        const path = join(ROOT, dir, f);
        const input = loadText({ path, text: readFileSync(path, "utf8"), kind: "text" });
        const hits = check(input, [choosePacks(input, {})[0]]).map((x) => `${x.ruleId} ${JSON.stringify(x.match)}`);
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
      const pack = choosePacks(input, {})[0];
      expect(pack.id).toBe(PACK.code);
      const bad = check(input, [pack]).filter((x) => x.severity !== "info").map((x) => `${x.ruleId} ${JSON.stringify(x.match)}`);
      expect(bad).toEqual([]);
    });
  }
}

// Clean UI source and stock templates as shipped: ui may leave info notes, never a warn, error or score.
const UI_SETS = { clean: join(ROOT, "ui"), template: join(import.meta.dir, "corpus/template/ui") };
const uiFiles = Object.entries(UI_SETS).flatMap(([set, dir]) => readdirSync(dir).filter((f) => f !== "SOURCES.md").map((f) => ({ set, f, path: join(dir, f) })));
const uiRun = (path: string) => {
  const input = loadText({ path, text: readFileSync(path, "utf8") });
  const pack = choosePacks(input, {}).find((p) => p.id === "ui");
  if (!pack) throw new Error(`${path} is not routed to ui`);
  return { input, findings: check(input, [pack]) };
};
const infoCounts: Record<string, number> = {};
for (const { set, f, path } of uiFiles) {
  const { input, findings } = uiRun(path);
  for (const x of findings) if (x.severity === "info") infoCounts[x.ruleId] = (infoCounts[x.ruleId] ?? 0) + 1;
  test(`${set} ui corpus ${f} has no ui warn or error findings and score 0`, () => {
    expect(findings.filter((x) => x.severity !== "info").map((x) => `${x.ruleId} ${x.message}`)).toEqual([]);
    expect(score(findings, input, "ui")).toBe(0);
  });
}
const infoSummary = Object.entries(infoCounts).sort().map(([id, n]) => `${id}=${n}`).join(", ");
test(`ui info counts over ${uiFiles.length} clean and template files: ${infoSummary || "none"}`, () => {
  expect(uiFiles.length).toBeGreaterThan(0);
});

test("corpus sizes meet the release bar", () => {
  expect(readdirSync(join(ROOT, "en")).length).toBeGreaterThanOrEqual(10);
  expect(readdirSync(join(ROOT, "id")).length).toBeGreaterThanOrEqual(10);
  expect(readdirSync(join(ROOT, "commit")).length).toBeGreaterThanOrEqual(20);
  for (const dir of ["zh", "ja"]) expect(readdirSync(join(ROOT, dir)).filter((f) => f.endsWith(".md") && f !== "SOURCES.md").length).toBeGreaterThanOrEqual(20);
  for (const lang of LANGS) expect(readdirSync(join(ROOT, "code", lang)).length).toBeGreaterThanOrEqual(10);
  expect(uiFiles.filter((x) => x.set === "clean").length).toBeGreaterThanOrEqual(30);
  expect(uiFiles.filter((x) => x.set === "template").length).toBeGreaterThanOrEqual(12);
  expect(uiFiles.filter((x) => x.set === "template" && x.f.startsWith("shadcn-ui-ui__") && x.f.endsWith(".tsx")).length).toBeGreaterThanOrEqual(3);
});
