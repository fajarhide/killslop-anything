import { expect, test } from "bun:test";
import { check } from "../../src/core/run";
import { loadText } from "../../src/loaders/text";
import { ui } from "../../src/packs/ui";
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

// TSX generics, <T, with no closing ">": the tag reader must not run to EOF for each one.
test("scanUi reads 300k chars of unclosed TSX generics in under 1s", () => {
  const text = "const f = <T,".repeat(N / 13) + "\n";
  const start = performance.now();
  scanUi(text, "long.tsx");
  expect(performance.now() - start).toBeLessThan(1000);
});

// The structure rules walk siblings and descendants; deep nesting must stay linear through check.
const CHECK_CASES: Array<[string, string, string]> = [
  ["nested grids", "grid.html", '<div class="grid grid-cols-3">'.repeat(N / 30)],
  ["nested dots", "dots.html", '<span class="rounded-full bg-red-500">'.repeat(N / 38)],
  ["nested jsx grids", "grid.tsx", 'x = <div className="grid grid-cols-3">'.repeat(N / 38)],
];

for (const [name, path, text] of CHECK_CASES)
  test(`ui pack checks a ${text.length}-char line (${name}) in under 1s`, () => {
    const input = loadText({ path, text: text + "\n" });
    const start = performance.now();
    check(input, [ui]);
    expect(performance.now() - start).toBeLessThan(1000);
  });

// 20k flat sibling cards in one parent: every rule that walks siblings must stay linear in the sibling count.
test("ui pack checks 20k sibling cards in one parent in under 1s", () => {
  const text = "<section>" + '<div class="rounded-xl shadow-md"><p>9%</p><p>Two words</p></div>'.repeat(20_000) + "</section>\n";
  const input = loadText({ path: "cards.html", text });
  const start = performance.now();
  check(input, [ui]);
  expect(performance.now() - start).toBeLessThan(1000);
});

// Hostile inputs at 100k chars, each once a quadratic path.
const HOSTILE: Array<[string, string, string]> = [
  ["border-radius then spaces", "radius.html", '<div><span style="border-radius:' + " ".repeat(100_000) + '">x</span><span>y</span></div>'],
  ["a gradient with thousands of purple stops", "stops.css", ".a{background:linear-gradient(" + "#7c3aed,".repeat(12_500) + "#7c3aed)}"],
  ["open tags that close at the far end", "tags.tsx", "x = " + "(<A ".repeat(25_000) + ">("],
];

for (const [name, path, text] of HOSTILE)
  test(`ui pack checks ${text.length} chars of ${name} in under 1s`, () => {
    const input = loadText({ path, text: text + "\n" });
    const start = performance.now();
    check(input, [ui]);
    expect(performance.now() - start).toBeLessThan(1000);
  });
