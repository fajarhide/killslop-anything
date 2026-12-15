import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { applyFixes } from "../../src/core/fix";
import { loadText } from "../../src/loaders/text";
import { code } from "../../src/packs/code";

const DIR = join(import.meta.dir, "../../src/packs/code/fixtures");

const lineOf = (text: string, i: number): [number, number] => {
  const end = text.indexOf("\n", i);
  return [text.lastIndexOf("\n", i - 1) + 1, end < 0 ? text.length : end];
};

// A fixed offset is safe when it is comment text, or whitespace with no code between it and the next comment
// character on its line (indentation of a comment-only line, the gap before a trailing comment, a line's ending).
// Blanks that end the range before code are safe too when the replacement ends in a blank, as in `# a \u2014 ?>`.
function unsafeOffsets(text: string, comments: string, codeView: string, from: number, to: number, tailBlank: boolean): number[] {
  const bad: number[] = [];
  for (let i = from; i < to; i++) {
    if (!/\s/.test(comments[i]!)) continue;
    const [s, e] = lineOf(text, i);
    let stop = i;
    while (stop < e && !/\S/.test(comments[stop]!)) stop++;
    const rest = text[i] === "\n" ? codeView.slice(s, i) : codeView.slice(i, stop);
    if (!/\s/.test(text[i]!) || (/\S/.test(rest) && !(tailBlank && /^[ \t]+$/.test(text.slice(i, to))))) bad.push(i);
  }
  return bad;
}

test("every fix in every code fixture stays inside the comments view", () => {
  let checked = 0;
  for (const rule of readdirSync(DIR))
    for (const f of readdirSync(join(DIR, rule)).filter((f) => !f.includes(".fixed."))) {
      const input = loadText({ path: join(DIR, rule, f), text: readFileSync(join(DIR, rule, f), "utf8") });
      for (const r of code.rules)
        for (const x of r.detect(input))
          if (x.fix) {
            checked++;
            expect(unsafeOffsets(input.text, input.masked, input.source!.code, x.fix.offset, x.fix.endOffset, /[ \t]$/.test(x.fix.replacement)), `${r.id} on ${rule}/${f}`).toEqual([]);
          }
    }
  expect(checked).toBeGreaterThan(0);
});

test("banner fix on a CRLF file removes the \\r\\n", () => {
  const input = loadText({ path: "a.ts", text: "x();\r\n// ===== Helpers =====\r\ny();\r\n" });
  const found = code.rules.flatMap((r) => r.detect(input));
  expect(applyFixes(input.text, found).text).toBe("x();\r\ny();\r\n");
});

test("a banner on the last line without a newline leaves the line before it alone", () => {
  const input = loadText({ path: "a.sh", text: "make\n# ==========" });
  const found = code.rules.flatMap((r) => r.detect(input));
  expect(applyFixes(input.text, found).text).toBe("make\n");
});

test("a banner line inside a block comment with other text is not deleted", () => {
  const input = loadText({ path: "a.ts", text: "/* Config\n * =======\n */\nx();\n" });
  const found = code.rules.flatMap((r) => r.detect(input)).filter((f) => f.fix);
  expect(found).toEqual([]);
});
