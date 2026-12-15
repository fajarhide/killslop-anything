import { expect, test } from "bun:test";
import { loadText } from "../../src/loaders/text";
import { densityRule, zhParagraphs, ZH_SENT } from "../../src/packs/shared";

const meta = { id: "t.x", name: "x", severity: "warn" as const, why: "w", howToFix: "h" };
const rule = densityRule(meta, { patterns: [/X/g], min: 3, perK: 1 });
const words = (n: number) => Array(n).fill("w").join(" ");
const run = (text: string) => rule.detect(loadText({ path: "a.txt", text }));

test("below min returns nothing", () => expect(run("X " + words(98) + " X")).toEqual([]));
test("min reached returns every match with offsets", () => {
  const f = run("X " + words(98) + " X X");
  expect(f.length).toBe(3);
  expect(f[0].fix).toBeUndefined();
  expect(f.map((x) => x.match)).toEqual(["X", "X", "X"]);
});
test("perK blocks a sparse text", () => expect(run("X X X " + words(5000))).toEqual([]));
test("overlaps keep the earlier match", () => {
  const r = densityRule(meta, { patterns: [/XY/g, /YZ/g, /Z/g], min: 1, perK: 0 });
  expect(r.detect(loadText({ path: "a.txt", text: "XYZ" })).map((x) => x.match)).toEqual(["XY", "Z"]);
});
test("a pattern without g throws", () => expect(() => densityRule(meta, { patterns: [/X/], min: 1, perK: 0 })).toThrow());
test("zhParagraphs", () => {
  expect(zhParagraphs("甲。\n乙。\n丙。").length).toBe(3);
  expect(zhParagraphs("甲。\n乙。\n\n丙。").length).toBe(2);
});
test("ZH_SENT", () => {
  const re = () => new RegExp(ZH_SENT + "当然可以", "gu");
  expect(re().test("当然可以")).toBe(true);
  expect(re().test("好。当然可以")).toBe(true);
  expect(re().test("他说当然可以")).toBe(false);
});
