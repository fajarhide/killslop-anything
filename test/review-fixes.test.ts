import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { maskText } from "../src/core/mask";
import { check } from "../src/core/run";
import { applyFixes } from "../src/core/fix";
import { loadCommitFile } from "../src/loaders/git";
import { loadText } from "../src/loaders/text";
import { proseEn } from "../src/packs/prose-en";

const CLI = join(import.meta.dir, "../src/cli.ts");
const run = (args: string[], stdin = "") => {
  const p = Bun.spawnSync(["bun", CLI, ...args], { stdin: Buffer.from(stdin) });
  return { code: p.exitCode, out: p.stdout.toString(), err: p.stderr.toString() };
};

// The published CLI runs on Node, whose regex engine backtracks where Bun's does not.
function nodeCheck(text: string): { ms: number; code: number | null; out: string; err: string } {
  const dir = mkdtempSync(join(tmpdir(), "ks-node-"));
  const out = join(dir, "cli.mjs"); // .mjs: Node 18 does not detect ESM in a .js file without package.json
  const b = Bun.spawnSync(["bun", "build", CLI, "--target", "node", "--outfile", out]);
  if (b.exitCode !== 0) throw new Error(b.stderr.toString());
  const f = join(dir, "in.md");
  writeFileSync(f, text);
  const t = Date.now();
  const p = Bun.spawnSync(["timeout", "20", "node", out, "check", f]);
  return { ms: Date.now() - t, code: p.exitCode, out: p.stdout.toString(), err: p.stderr.toString() };
}

test("under Node, a big fenced block does not make sentence-start rules hang", () => {
  const r = nodeCheck("Intro.\n\n```\n" + "x = 1\n".repeat(50000) + "```\n\nHere's the thing: done.\n");
  expect(r.ms).toBeLessThan(5000);
  expect(r.out, r.err).toContain("prose.en.throat-clearing");
}, 30000);

test("under Node, one long unbroken masked line does not hang", () => {
  const r = nodeCheck("Intro.\n\n```\n" + "x".repeat(200000) + "\n```\n\nok.\n");
  expect(r.ms).toBeLessThan(5000);
  expect(r.code, r.err).toBe(0);
}, 30000);

test("under Node, the ID weasel rule stays fast on one long line", () => {
  const r = nodeCheck("kata ".repeat(40000) + "penelitian menunjukkan hasil yang dan ini di untuk");
  expect(r.ms).toBeLessThan(5000);
}, 30000);

test("loadCommitFile stops at the git commit -v scissors line", () => {
  const dir = mkdtempSync(join(tmpdir(), "ks-"));
  const p = join(dir, "COMMIT_EDITMSG");
  writeFileSync(p, "Fix login\n\n# ------------------------ >8 ------------------------\n# Do not modify or remove the line above.\ndiff --git a/x b/x\n+we utilize \u2014 it\n");
  expect(loadCommitFile(p).text.trim()).toBe("Fix login");
});

test("non-UTF-8 files are rejected and never rewritten", () => {
  const dir = mkdtempSync(join(tmpdir(), "ks-"));
  const f = join(dir, "a.md");
  const bytes = Buffer.concat([Buffer.from("caf"), Buffer.from([0xe9]), Buffer.from(" in order to go\n")]);
  writeFileSync(f, bytes);
  const r = run(["fix", "--write", f]);
  expect(r.code).toBe(2);
  expect(r.err).toContain("UTF-8");
  expect(readFileSync(f).equals(bytes)).toBe(true);
});

test("relative link targets and reference definitions are masked", () => {
  const t = "See [guide](./docs/utilize-api.md) and ![](img/facilitate.png).\n\n[ref]: ./utilize.md\n";
  const m = maskText(t, "markdown");
  expect(m).not.toContain("utilize");
  expect(m).not.toContain("facilitate");
  expect(m).toContain("guide");
});

test("dash fix keeps CRLF line endings", () => {
  const text = "word \u2014\r\nnext \u2014 line\r\n";
  const input = loadText({ text });
  const out = applyFixes(text, check(input, [proseEn])).text;
  expect(out).toBe("word,\r\nnext, line\r\n");
});

test("check with no arguments and empty piped stdin is a usage error", () => {
  expect(run(["check"], "").code).toBe(2);
  expect(run(["check", "-"], "").code).toBe(0);
});
