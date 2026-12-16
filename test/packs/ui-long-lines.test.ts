import { expect, test } from "bun:test";
import { scanUi } from "../../src/packs/ui/scan";

// One 300k-character line: every scanner must stay a single forward pass, unclosed input ends at EOF.
const N = 300_000;
const CASES: Array<[string, string, string]> = [
  ["minified css", "min.css", ".a{color:red;box-shadow:0 0 4px #fff}".repeat(N / 37)],
  ["repeated divs", "long.html", '<div class="p-4 bg-[#fff]">x'.repeat(N / 28)],
  ["repeated jsx divs", "long.tsx", 'x = <div className="p-4">{a}'.repeat(N / 28)],
  ["unclosed class", "long.html", '<div class="' + "a ".repeat(N / 2)],
  ["unclosed comment", "long.css", "/*" + ".a{color:red}".repeat(N / 13)],
  ["unclosed comment in html", "long.html", "<style>/*" + "a{b:c}".repeat(N / 6)],
];

for (const [name, path, text] of CASES)
  test(`scanUi reads a ${text.length}-char line (${name}) in under 1s`, () => {
    const start = performance.now();
    scanUi(text + "\n", path);
    expect(performance.now() - start).toBeLessThan(1000);
  });
