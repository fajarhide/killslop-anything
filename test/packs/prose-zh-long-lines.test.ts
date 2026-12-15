import { expect, test } from "bun:test";
import { check } from "../../src/core/run";
import { loadText } from "../../src/loaders/text";
import { proseZh } from "../../src/packs/prose-zh";

// One 300k-character line with no stop: every bounded gap and lookbehind must stay linear.
const N = 300_000;
const CASES: Array<[string, string]> = [
  ["no-stop", "不是很好，".repeat(N / 5)],
  ["openers", "首先其次此外与其说值得注意的是奠定了开启**原理在当今".repeat(N / 28)],
  ["dashes", "数据\u2014\u2014迁移\u2014".repeat(N / 6)],
  ["hits", "不是这样而是那样，至关重要\u2014\u2014值得注意的是此外**原理**：".repeat(N / 30)],
  ["era", "在" + "飞".repeat(N) + "的今天"],
];

for (const [name, text] of CASES)
  test(`prose-zh checks a ${text.length}-char Chinese line (${name}) in under 1s`, () => {
    const input = loadText({ path: "long.md", text: text + "\n", kind: "text" });
    const start = performance.now();
    check(input, [proseZh]);
    expect(performance.now() - start).toBeLessThan(1000);
  });
