import { expect, test } from "bun:test";
import { check } from "../../src/core/run";
import { loadText } from "../../src/loaders/text";
import { proseJa } from "../../src/packs/prose-ja";

// One 300k-character line: every bounded gap, lookbehind and the sentence split must stay linear.
const N = 300_000;
const CASES: Array<[string, string]> = [
  ["leftovers", "もちろんです！良い質問ですね。".repeat(N / 15)],
  ["steps", "まず、次に、最後に、".repeat(N / 10)],
  ["not-but", "単なるではなく".repeat(N / 7)],
  ["ending-repeat", "しています。".repeat(N / 6)],
  ["quotes", "「素晴らしい質問ですね".repeat(N / 11)],
  ["no-stop", "の".repeat(N)],
];

for (const [name, text] of CASES)
  test(`prose-ja checks a ${text.length}-char Japanese line (${name}) in under 1s`, () => {
    const input = loadText({ path: "long.md", text: text + "\n", kind: "text" });
    const start = performance.now();
    check(input, [proseJa]);
    expect(performance.now() - start).toBeLessThan(1000);
  });
