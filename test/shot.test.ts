import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { contrastRatio, loadPlaywright, runShot } from "../src/shot";

const write = { out: process.stdout.write, err: process.stderr.write };
afterEach(() => {
  process.stdout.write = write.out;
  process.stderr.write = write.err;
});

// Runs shot in-process and keeps what it prints.
async function shot(args: string[], load?: typeof loadPlaywright) {
  let out = "";
  let err = "";
  process.stdout.write = ((s: string) => ((out += s), true)) as typeof process.stdout.write;
  process.stderr.write = ((s: string) => ((err += s), true)) as typeof process.stderr.write;
  try {
    const code = await runShot(args, load);
    return { code, out, err };
  } finally {
    process.stdout.write = write.out;
    process.stderr.write = write.err;
  }
}

test("shot without Playwright exits 2 with the install hint and no stack trace", async () => {
  const r = await shot(["a.html", "b.html"], async () => undefined);
  expect(r.code).toBe(2);
  expect(r.err).toContain("shot needs Playwright: npm i -D playwright && npx playwright install chromium");
  expect(r.err).not.toMatch(/\n\s+at /);
  expect(r.out).toBe("");
});

test("shot needs two inputs", async () => {
  const r = await shot(["a.html"], async () => undefined);
  expect(r.code).toBe(2);
  expect(r.err).toContain("shot needs two inputs");
});

test("contrastRatio gives 21 for black on white and about 4.48 for #777 on white", () => {
  expect(contrastRatio("#000", "#fff")).toBeCloseTo(21, 5);
  expect(contrastRatio("#777777", "rgb(255, 255, 255)")).toBeCloseTo(4.48, 2);
  expect(contrastRatio("rgba(0, 0, 0, 0)", "#fff")).toBeCloseTo(1, 5);
});

const pw = await loadPlaywright();
if (!pw) console.log("note: Playwright is not installed, skipping the shot screenshot test");

test.skipIf(!pw)(
  "shot writes three PNGs and reports the low-contrast text on the after page",
  async () => {
    const d = mkdtempSync(join(tmpdir(), "ks-shot-"));
    const page = (color: string) => `<!doctype html><html><body style="background:#fff"><h1 style="color:#111">Title</h1><p style="color:${color}">Some body text</p></body></html>`;
    writeFileSync(join(d, "before.html"), page("#222"));
    writeFileSync(join(d, "after.html"), page("#aaa"));
    const out = join(d, "out");
    const r = await shot([join(d, "before.html"), join(d, "after.html"), "--out", out, "--width", "640"]);
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    for (const f of ["before.png", "after.png", "compare.png"]) expect(statSync(join(out, f)).size).toBeGreaterThan(0);
    const lines = r.out.split("\n").filter((l) => l.includes(" info ui.contrast "));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("after.html");
    expect(lines[0]).toContain("Some body text");
  },
  60000,
);

test("the CLI routes shot and lists it in the help", () => {
  const cli = join(import.meta.dir, "../src/cli.ts");
  const r = Bun.spawnSync(["bun", cli, "shot", "only-one.html"]);
  expect(r.exitCode).toBe(2);
  expect(r.stderr.toString()).toBe("killslop: shot needs two inputs: <before> <after> (HTML files or http(s) URLs)\n");
  expect(Bun.spawnSync(["bun", cli, "--help"]).stderr.toString()).toContain("killslop shot <before> <after> [--out dir] [--width 1280] [--full-page]");
});
