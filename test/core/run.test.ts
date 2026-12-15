import { expect, test } from "bun:test";
import { patternRule } from "../../src/core/rule";
import { check } from "../../src/core/run";
import { loadText } from "../../src/loaders/text";
import type { Pack } from "../../src/core/types";

const base = { name: "x", severity: "warn" as const, why: "", howToFix: "" };
const pack: Pack = {
  id: "t", name: "t", inputKinds: ["text"], recipe: "",
  rules: [
    patternRule({ ...base, id: "t.b", patterns: [/bbb/g] }),
    patternRule({ ...base, id: "t.a", patterns: [/aaa/g] }),
    patternRule({ ...base, id: "t.git", patterns: [/aaa/g], appliesTo: ["git-message"] }),
  ],
};

test("check sorts findings by offset and filters rules by input kind", () => {
  const f = check(loadText({ text: "bbb aaa" }), [pack]);
  expect(f.map((x) => x.ruleId)).toEqual(["t.b", "t.a"]);
  const g = check(loadText({ text: "aaa", kind: "git-message" }), [pack]);
  expect(g.map((x) => x.ruleId).sort()).toEqual(["t.a", "t.git"]);
});
