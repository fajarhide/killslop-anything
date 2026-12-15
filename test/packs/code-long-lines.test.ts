import { expect, test } from "bun:test";
import { check } from "../../src/core/run";
import { loadText } from "../../src/loaders/text";
import { code } from "../../src/packs/code";

// A minified file is one long line; a regex that retries an unbounded quantifier at every blank hangs on it.
const N = 300_000;
const CASES: Array<[string, string]> = [
  ["min.ts", "let a = 1;" + " ".repeat(N) + "// @ts-ignore keep \u2014 this\n"],
  ["min2.ts", "x=f(1);console.log(x);".repeat(N / 22) + "/* note \u2013 here */\n"],
  ["min.go", "var a = 1" + " ".repeat(N) + "// x \u2014 y\n"],
  ["min.sh", "a=1" + " ".repeat(N) + "# set -x \u2014 here\n"],
  ["min2.sh", "a=1; echo ok; ".repeat(N / 14) + "# note\n"],
];

for (const [path, text] of CASES)
  test(`code pack checks a ${text.length}-char line in ${path} in under 1s`, () => {
    const input = loadText({ path, text });
    const start = performance.now();
    check(input, [code]);
    expect(performance.now() - start).toBeLessThan(1000);
  });
