import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CLI = join(import.meta.dir, "../src/cli.ts");

function run(args: string[], stdin = "") {
  const p = Bun.spawnSync(["bun", CLI, ...args], { stdin: Buffer.from(stdin) });
  return { code: p.exitCode, out: p.stdout.toString(), err: p.stderr.toString() };
}

const tmp = () => mkdtempSync(join(tmpdir(), "ks-cli-"));

test("empty stdin: score 0, exit 0", () => {
  const r = run(["check", "-"], "");
  expect(r.out).toContain("score 0");
  expect(r.code).toBe(0);
});

test("em dash on stdin exits 1 with the rule id", () => {
  const r = run(["check", "-"], "a \u2014 b");
  expect(r.code).toBe(1);
  expect(r.out).toContain("prose.en.em-dash");
  expect(r.out).toMatch(/^<stdin>:1:2 error prose\.en\.em-dash /m);
});

test("--max-score triggers exit 1 on warn-only text", () => {
  expect(run(["check", "-"], "We delve into logs.").code).toBe(0);
  expect(run(["check", "--max-score", "0", "-"], "We delve into logs.").code).toBe(1);
});

test("Indonesian text picks the prose-id pack", () => {
  const r = run(["check", "--json", "-"], "Mari kita selami cara kerja cache ini dan apa yang terjadi di dalamnya.");
  const j = JSON.parse(r.out);
  expect(j[0].pack).toBe("prose-id");
  expect(j[0].findings[0].ruleId).toBe("prose.id.mari-kita");
});

test("--pack overrides detection and unknown pack exits 2", () => {
  expect(JSON.parse(run(["check", "--json", "--pack", "commit", "-"], "Update").out)[0].findings[0].ruleId).toBe("commit.generic-subject");
  expect(run(["check", "--pack", "nope", "-"], "x").code).toBe(2);
});

test("binary file is rejected with exit 2", () => {
  const d = tmp();
  writeFileSync(join(d, "b.bin"), Buffer.from([0x61, 0x00, 0x62]));
  const r = run(["check", join(d, "b.bin")]);
  expect(r.code).toBe(2);
  expect(r.err).toContain("binary");
});

test("missing file exits 2", () => {
  expect(run(["check", "/nonexistent/x.md"]).code).toBe(2);
});

test("5 MB file finishes under 5 s", () => {
  const d = tmp();
  const para = "The cache was warm and we utilize it a lot. It's worth noting that logs rotate daily.\n\n";
  writeFileSync(join(d, "big.md"), para.repeat(Math.ceil((5 * 1024 * 1024) / para.length)));
  const t = Date.now();
  const r = run(["check", join(d, "big.md")]);
  expect(Date.now() - t).toBeLessThan(5000);
  expect(r.out).toContain("score");
}, 20000);

test("fix without --write leaves the file unchanged and prints a diff", () => {
  const d = tmp();
  const f = join(d, "a.md");
  writeFileSync(f, "We utilize a cache \u2014 finally.\n");
  const r = run(["fix", f]);
  expect(readFileSync(f, "utf8")).toBe("We utilize a cache \u2014 finally.\n");
  expect(r.out).toContain("+We use a cache, finally.");
  expect(r.out).toMatch(/score \d+ -> \d+/);
});

test("fix --write edits the file in place", () => {
  const d = tmp();
  const f = join(d, "a.md");
  writeFileSync(f, "We utilize a cache.\n");
  run(["fix", "--write", f]);
  expect(readFileSync(f, "utf8")).toBe("We use a cache.\n");
});

test("diff prints before and after with scores", () => {
  const d = tmp();
  writeFileSync(join(d, "b.md"), "We delve into it.\n");
  writeFileSync(join(d, "a.md"), "We read it.\n");
  const r = run(["diff", join(d, "b.md"), join(d, "a.md")]);
  expect(r.out).toContain("-We delve into it.");
  expect(r.out.trim().split("\n").at(-1)).toMatch(/^score \d+ -> 0 \(1 findings fixed\)$/);
});

test("rules lists ids", () => {
  const r = run(["rules", "--pack", "commit"]);
  expect(r.out).toContain("commit.generic-subject");
  expect(r.code).toBe(0);
});

test("no command prints usage and exits 2", () => {
  expect(run([]).code).toBe(2);
});
