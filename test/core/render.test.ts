import { expect, test } from "bun:test";
import { renderDiff } from "../../src/core/render";
import { patternRule } from "../../src/core/rule";
import { loadText } from "../../src/loaders/text";
import type { Pack } from "../../src/core/types";

const testPack: Pack = {
  id: "t", name: "t", inputKinds: ["text"], recipe: "",
  rules: [patternRule({ id: "t.delve", name: "delve", severity: "warn", why: "", howToFix: "", patterns: [/\bdelve\b/g] })],
};

test("renderDiff ends with the score line", () => {
  const out = renderDiff(loadText({ text: "We delve." }), loadText({ text: "We dig." }), [testPack], { color: false });
  expect(out.trim().split("\n").at(-1)).toBe("score 80 -> 0 (1 findings fixed)");
  expect(out).toContain("-We delve.");
  expect(out).toContain("+We dig.");
  expect(out).not.toContain("\x1b[");
});

test("renderDiff colors only when asked", () => {
  const out = renderDiff(loadText({ text: "a" }), loadText({ text: "b" }), [testPack], { color: true });
  expect(out).toContain("\x1b[");
});
