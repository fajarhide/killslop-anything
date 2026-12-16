import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CLI = join(import.meta.dir, "../src/cli.ts");

function run(args: string[], cwd: string) {
  const p = Bun.spawnSync(["bun", CLI, ...args], { cwd, stdin: Buffer.from("") });
  return { code: p.exitCode, out: p.stdout.toString(), err: p.stderr.toString() };
}

const DASH = "a \u2014 b\n";

function setup(list: string) {
  const d = mkdtempSync(join(tmpdir(), "ks-ff-"));
  writeFileSync(join(d, "a.md"), `${DASH}A clean line.\n`);
  writeFileSync(join(d, "list"), list);
  return d;
}

test("a range outside the finding drops it and counts it as older", () => {
  const d = setup("a.md:2\n");
  const r = run(["check", "--files-from", "list"], d);
  expect(r.out).not.toContain("em-dash");
  expect(r.code).toBe(0);
  const j = JSON.parse(run(["check", "--json", "--files-from", "list"], d).out);
  expect(j[0].findings).toEqual([]);
  expect(j[0].older).toBe(1);
});

test("a range on the finding's line reports it and exits 1", () => {
  const d = setup("a.md:1\r\n");
  const r = run(["check", "--files-from", "list"], d);
  expect(r.out).toContain("prose.en.em-dash");
  expect(r.code).toBe(1);
});

test("a bare path keeps every finding and older is 0", () => {
  const j = JSON.parse(run(["check", "--json", "--files-from", "list"], setup("a.md\n")).out);
  expect(j[0].findings.length).toBe(1);
  expect(j[0].older).toBe(0);
});

test("a path holding a colon is read whole unless ranges follow the last colon", () => {
  const d = setup("b:c.md\nb:c.md:9\n");
  writeFileSync(join(d, "b:c.md"), DASH);
  const j = JSON.parse(run(["check", "--json", "--files-from", "list"], d).out);
  expect(j[0].path).toBe("b:c.md");
  expect(j[0].findings.length).toBe(1);
});

test("unaccepted, missing, binary and non-UTF-8 files are skipped with a note and exit 0", () => {
  const d = setup("img.png\nmissing.md\ndata.txt\nold.md\nbin.md\na.md:2\n");
  writeFileSync(join(d, "img.png"), "png");
  writeFileSync(join(d, "data.txt"), DASH);
  writeFileSync(join(d, "old.md"), Buffer.from("caf\xe9\n", "latin1"));
  writeFileSync(join(d, "bin.md"), Buffer.from([0x61, 0x00, 0x62]));
  const r = run(["check", "--files-from", "list"], d);
  for (const f of ["img.png", "missing.md", "data.txt", "old.md", "bin.md"]) expect(r.err).toContain(f);
  expect(r.code).toBe(0);
});

test("an empty list prints no files matched and exits 0", () => {
  const r = run(["check", "--files-from", "list"], setup(""));
  expect(r.err).toContain("killslop: no files matched");
  expect(r.code).toBe(0);
});

test("fix --write --files-from fixes only findings inside the range", () => {
  const d = setup("a.md:2\n");
  writeFileSync(join(d, "a.md"), `${DASH}${DASH}`);
  const r = run(["fix", "--write", "--files-from", "list"], d);
  expect(r.code).toBe(0);
  const lines = readFileSync(join(d, "a.md"), "utf8").split("\n");
  expect(lines[0]).toContain("\u2014");
  expect(lines[1]).not.toContain("\u2014");
});

test("files under a directory a walk skips are left out with a note", () => {
  const d = setup("vendor/x.md:1\ndist/a.js:1\n");
  for (const [dir, f] of [["vendor", "x.md"], ["dist", "a.js"]]) {
    mkdirSync(join(d, dir));
    writeFileSync(join(d, dir, f), DASH);
  }
  const r = run(["check", "--json", "--files-from", "list"], d);
  expect(JSON.parse(r.out)).toEqual([]);
  expect(r.err).toContain("vendor/x.md: in a skipped directory, skipped");
  expect(r.err).toContain("dist/a.js: in a skipped directory, skipped");
  expect(r.code).toBe(0);
});

test("a multi-range spec keeps findings in any of its ranges", () => {
  const d = setup("a.md:1-2,4\n");
  writeFileSync(join(d, "a.md"), `${DASH}ok\n${DASH}${DASH}`);
  const j = JSON.parse(run(["check", "--json", "--files-from", "list"], d).out);
  expect(j[0].findings.map((f: { location: { line: number } }) => f.location.line)).toEqual([1, 4]);
  expect(j[0].older).toBe(1);
});

test("./ and absolute paths through a dot directory are checked; vendor/ is still skipped", () => {
  const d = join(mkdtempSync(join(tmpdir(), "ks-ff-")), ".cache");
  mkdirSync(join(d, "vendor"), { recursive: true });
  writeFileSync(join(d, "a.md"), DASH);
  writeFileSync(join(d, "b.md"), DASH);
  writeFileSync(join(d, "vendor", "x.md"), DASH);
  writeFileSync(join(d, "list"), `./a.md:1\n${join(d, "b.md")}:1\nvendor/x.md:1\n`);
  const r = run(["check", "--json", "--files-from", "list"], d);
  expect(JSON.parse(r.out).map((e: { findings: unknown[] }) => e.findings.length)).toEqual([1, 1]);
  expect(r.err).not.toContain("a.md: in a skipped directory");
  expect(r.err).not.toContain("b.md: in a skipped directory");
  expect(r.err).toContain("vendor/x.md: in a skipped directory, skipped");
});

const CLUSTER = readFileSync(join(import.meta.dir, "../src/packs/ui/fixtures/ui.cluster/flag-1.tsx"), "utf8");

function uiEntry(list: string) {
  const d = mkdtempSync(join(tmpdir(), "ks-ff-"));
  writeFileSync(join(d, "a.tsx"), CLUSTER);
  writeFileSync(join(d, "list"), list);
  return JSON.parse(run(["check", "--json", "--files-from", "list"], d).out).find((e: { pack: string }) => e.pack === "ui");
}

test("a range on one cluster contributor's line keeps the cluster and its score", () => {
  // Line 7 holds only the hero pill.
  const e = uiEntry("a.tsx:7\n");
  expect(e.findings.map((f: { ruleId: string }) => f.ruleId)).toEqual(["ui.cluster", "ui.hero-pill"]);
  expect(e.score).toBe(100);
});

test("a range on no cluster contributor drops the cluster", () => {
  const e = uiEntry("a.tsx:1-5\n");
  expect(e.findings).toEqual([]);
  expect(e.score).toBe(0);
});
