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

test("a non-UTF-8 file found in a directory walk is skipped without exit 2; named directly it exits 2", () => {
  const d = tmp();
  writeFileSync(join(d, "latin.php"), Buffer.from("<?php // caf\xe9\n", "latin1"));
  writeFileSync(join(d, "ok.ts"), "export const a = 1;\n");
  const r = run(["check", d]);
  expect(r.err).toContain("not valid UTF-8");
  expect(r.out).toContain("ok.ts: score 0");
  expect(r.code).toBe(0);
  expect(run(["check", join(d, "latin.php")]).code).toBe(2);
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

test("fix on a Go file rebuilds the after side as source", () => {
  const d = tmp();
  const f = join(d, "a.go");
  writeFileSync(f, "package a\n\n// retry \u2014 then fail\nfunc f() {}\n");
  const r = run(["fix", f]);
  expect(r.out).toContain("+// retry, then fail");
  expect(r.out.trim().split("\n").at(-1)).toMatch(/-> 0 /);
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

test("check - --lang go reads stdin as source with the code pack", () => {
  const r = run(["check", "-", "--lang", "go"], "x := 1 // y");
  expect(r.code).toBe(0);
  expect(r.out).toContain("(code, 0 findings)");
});

test("--lang with an unknown language exits 2", () => {
  expect(run(["check", "-", "--lang", "cobol"], "x").code).toBe(2);
});

test("--pack code on a non-source file is a usage error", () => {
  const d = tmp();
  const f = join(d, "README.md");
  writeFileSync(f, "Hello.\n");
  const r = run(["check", "--pack", "code", f]);
  expect(r.code).toBe(2);
  expect(r.err).toContain(`${f}: not a source file; the code pack reads .go .rs .php .js .ts .sh .tf`);
});

test("check - with Go text and no --lang stays on prose", () => {
  const r = run(["check", "--json", "-"], "package main\n\nfunc main() {\n\tx := 1 // y\n}\n");
  expect(JSON.parse(r.out)[0].pack).toBe("prose-en");
});

test("a .go file is checked with the code pack", () => {
  const d = tmp();
  const f = join(d, "main.go");
  writeFileSync(f, "package main\n");
  expect(run(["check", f]).out).toContain("(code, 0 findings)");
});

test("fix --write on a directory skips generated files", () => {
  const d = tmp();
  const banner = "// ============\n// Helpers\n// ============\npackage a\n";
  const gen = "// Code generated by tool. DO NOT EDIT.\n" + banner;
  writeFileSync(join(d, "a.go"), banner);
  writeFileSync(join(d, "gen.go"), gen);
  writeFileSync(join(d, "clean.go"), "package a\n");
  const r = run(["fix", "--write", d]);
  expect(r.code).toBe(0);
  expect(readFileSync(join(d, "a.go"), "utf8")).not.toBe(banner);
  expect(readFileSync(join(d, "gen.go"), "utf8")).toBe(gen);
  expect(readFileSync(join(d, "clean.go"), "utf8")).toBe("package a\n");
});

test("check on a directory picks a pack per file", () => {
  const d = tmp();
  writeFileSync(join(d, "a.md"), "We delve into logs.\n");
  writeFileSync(join(d, "b.go"), "// ============\n// Helpers\n// ============\npackage a\n");
  const j = JSON.parse(run(["check", "--json", d]).out);
  const pack = (n: string) => j.find((r: { path: string }) => r.path.endsWith(n)).pack;
  expect(pack("a.md")).toBe("prose-en");
  expect(pack("b.go")).toBe("code");
});
