import { expect, test } from "bun:test";
import { patternRule } from "../../src/core/rule";
import { loadText } from "../../src/loaders/text";

const base = { name: "x", severity: "warn" as const, why: "", howToFix: "" };

test("patternRule finds offsets on masked text and reports original match", () => {
  const r = patternRule({ ...base, id: "t.x", patterns: [/\bdelve\b/gi] });
  const f = r.detect(loadText({ text: "We delve.\n`delve`" }));
  expect(f).toHaveLength(1);
  expect(f[0].location).toMatchObject({ kind: "text", line: 1, col: 4, offset: 3, endOffset: 8 });
  expect(f[0].match).toBe("delve");
  expect(f[0].ruleId).toBe("t.x");
});

test("patternRule reports line and column on later lines", () => {
  const r = patternRule({ ...base, id: "t.x", patterns: [/delve/g] });
  const f = r.detect(loadText({ text: "a\nbb delve" }));
  expect(f[0].location).toMatchObject({ line: 2, col: 4, endLine: 2, endCol: 9 });
});

test("patternRule rejects a regex without g", () => {
  expect(() => patternRule({ ...base, id: "t", patterns: [/x/] })).toThrow();
});

test("patternRule builds a fix from a string or a function", () => {
  const s = patternRule({ ...base, id: "t.s", patterns: [/utilize/g], fix: "use" });
  expect(s.detect(loadText({ text: "we utilize it" }))[0].fix).toEqual({ offset: 3, endOffset: 10, replacement: "use" });
  const fn = patternRule({ ...base, id: "t.f", patterns: [/Utilize/gi], fix: (m) => (m[0] === "U" ? "Use" : "use") });
  expect(fn.detect(loadText({ text: "Utilize" }))[0].fix?.replacement).toBe("Use");
});

test("appliesTo defaults to text and git-message", () => {
  expect(patternRule({ ...base, id: "t", patterns: [/x/g] }).appliesTo).toEqual(["text", "git-message"]);
});
