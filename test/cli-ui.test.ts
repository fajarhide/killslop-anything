import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { score } from "../src/core/score";
import type { Finding } from "../src/core/types";
import { loadText } from "../src/loaders/text";
import { fakeFinding } from "./helpers/fake";

const CLI = join(import.meta.dir, "../src/cli.ts");

function run(args: string[], stdin = "") {
  const p = Bun.spawnSync(["bun", CLI, ...args], { stdin: Buffer.from(stdin) });
  return { code: p.exitCode, out: p.stdout.toString(), err: p.stderr.toString() };
}

function dir(files: Record<string, string>): string {
  const d = mkdtempSync(join(tmpdir(), "ks-ui-"));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(d, name), text);
  return d;
}

const TSX = "export const A = () => <div className=\"p-4\">Hello</div>;\n";

test("check --json on a .tsx gives one entry each for code and ui", () => {
  const d = dir({ "a.tsx": TSX });
  const r = run(["check", "--json", join(d, "a.tsx")]);
  const j = JSON.parse(r.out);
  expect(j.map((e: { pack: string }) => e.pack)).toEqual(["code", "ui"]);
  expect(j[0].path).toBe(j[1].path);
  expect(r.code).toBe(0);
});

test("check --json on a .css gives one ui entry", () => {
  const d = dir({ "a.css": "/* note */\n.a { color: red; }\n" });
  const j = JSON.parse(run(["check", "--json", join(d, "a.css")]).out);
  expect(j.map((e: { pack: string }) => e.pack)).toEqual(["ui"]);
});

test("--pack code on a .tsx gives one entry", () => {
  const d = dir({ "a.tsx": TSX });
  const j = JSON.parse(run(["check", "--pack", "code", "--json", join(d, "a.tsx")]).out);
  expect(j.map((e: { pack: string }) => e.pack)).toEqual(["code"]);
});

test("a directory walk checks .vue, .ts and .md files", () => {
  const d = dir({ "a.vue": "<template><div>Hi</div></template>\n", "b.ts": "export const b = 1;\n", "c.md": "Plain words here.\n" });
  const j = JSON.parse(run(["check", "--json", d]).out);
  const got = j.map((e: { path: string; pack: string }) => `${e.path.slice(d.length + 1)} ${e.pack}`);
  expect(got).toEqual(["a.vue ui", "b.ts code", "c.md prose-en"]);
});

test("--pack code on a .css keeps the not-a-source-file error", () => {
  const d = dir({ "a.css": ".a { color: red; }\n" });
  const r = run(["check", "--pack", "code", join(d, "a.css")]);
  expect(r.code).toBe(2);
  expect(r.err).toContain("not a source file");
});

test("--pack ui on a .md is not a UI file", () => {
  const d = dir({ "c.md": "Plain words here.\n" });
  const r = run(["check", "--pack", "ui", join(d, "c.md")]);
  expect(r.code).toBe(2);
  expect(r.err).toContain("not a UI file; the ui pack reads .css .scss .html .htm .vue .svelte .astro .jsx .tsx");
});

test("--pack prose-en on an .html file still reads it as prose", () => {
  const d = dir({ "a.html": "<p>We delve into logs.</p>\n" });
  const j = JSON.parse(run(["check", "--pack", "prose-en", "--json", join(d, "a.html")]).out);
  expect(j[0].pack).toBe("prose-en");
  expect(j[0].findings.length).toBeGreaterThan(0);
});

test("--format github lists both packs of a .tsx in the summary", () => {
  const d = dir({ "a.tsx": TSX });
  const sum = join(d, "summary.md");
  const p = Bun.spawnSync(["bun", CLI, "check", "--format", "github", join(d, "a.tsx")], { env: { ...process.env, GITHUB_STEP_SUMMARY: sum } });
  expect(p.exitCode).toBe(0);
  const text = readFileSync(sum, "utf8");
  expect(text).toMatch(/a\.tsx \| code \|/);
  expect(text).toMatch(/a\.tsx \| ui \|/);
});

test("loadText reads UI files as markup with comments blanked", () => {
  const input = loadText({ path: "a.html", text: "<!-- hi -->\n<p>x</p>" });
  expect(input.kind).toBe("markup");
  expect(input.format).toBe("plain");
  expect(input.masked).toBe("           \n<p>x</p>");
  expect(loadText({ path: "a.css", text: "/* a\nb */.x{}" }).masked).toBe("    \n    .x{}");
});

const ui = (ruleId: string, severity: Finding["severity"] = "info"): Finding => ({ ...fakeFinding(severity), ruleId });
const css = loadText({ path: "a.css", text: ".a{}" });

test("ui score: info alone never raises it", () => {
  expect(score([ui("ui.purple-gradient")], css, "ui")).toBe(0);
  expect(score([ui("ui.a"), ui("ui.b"), ui("ui.c"), ui("ui.d"), ui("ui.e")], css, "ui")).toBe(0);
});

test("ui score: a cluster gives 20 per distinct rule, capped at 100", () => {
  const cluster = ui("ui.cluster", "warn");
  expect(score([cluster, ui("ui.a"), ui("ui.b"), ui("ui.c"), ui("ui.d")], css, "ui")).toBe(80);
  expect(score([cluster, ui("ui.a"), ui("ui.a"), ui("ui.b"), ui("ui.c"), ui("ui.d")], css, "ui")).toBe(80);
  expect(score([cluster, ui("ui.a"), ui("ui.b"), ui("ui.c"), ui("ui.d"), ui("ui.e")], css, "ui")).toBe(100);
  expect(score([cluster, ui("ui.a"), ui("ui.b"), ui("ui.c"), ui("ui.d"), ui("ui.e"), ui("ui.f")], css, "ui")).toBe(100);
});

test("check --max-score 30 on a .tsx with only ui info findings exits 0 and the ui score is 0", () => {
  const tsx = 'export const Hero = () => <h1 className="bg-gradient-to-r from-violet-600 to-pink-500 p-8">Hello</h1>;\n';
  const d = dir({ "a.tsx": tsx });
  const j = JSON.parse(run(["check", "--json", join(d, "a.tsx")]).out);
  const entry = j.find((e: { pack: string }) => e.pack === "ui");
  expect(entry.findings.map((f: { ruleId: string }) => f.ruleId)).toEqual(["ui.purple-gradient"]);
  expect(entry.score).toBe(0);
  expect(run(["check", "--max-score", "30", join(d, "a.tsx")]).code).toBe(0);
});

// The code pack reports but never fixes in JSX and TSX, and ui has no fixes, so a .tsx has nothing to apply.
const DASH_TSX = "// retry \u2014 then fail\nexport const A = () => <div className=\"p-4\">Hello</div>;\n";

test("fix without --write on a .tsx prints the code block only, not an empty ui one", () => {
  const d = dir({ "a.tsx": DASH_TSX });
  const r = run(["fix", join(d, "a.tsx")]);
  expect(r.out.match(/^score /gm)).toHaveLength(1);
  expect(r.out.match(/^--- /gm)).toHaveLength(1);
});

test("fix --write on a .tsx runs one pass for both packs and leaves the file alone", () => {
  const d = dir({ "a.tsx": DASH_TSX });
  const r = run(["fix", "--write", join(d, "a.tsx")]);
  expect(r.out).toBe(`${join(d, "a.tsx")}: 0 fixed, 0 skipped\n`);
  expect(readFileSync(join(d, "a.tsx"), "utf8")).toBe(DASH_TSX);
});

test("diff on a .tsx prints one block per pack", () => {
  const d = dir({ "b.tsx": DASH_TSX, "a.tsx": TSX });
  const r = run(["diff", join(d, "b.tsx"), join(d, "a.tsx")]);
  expect(r.out.match(/^score /gm)).toHaveLength(2);
  expect(r.out.match(/^--- /gm)).toHaveLength(2);
});
