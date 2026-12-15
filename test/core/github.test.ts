import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { githubAnnotations, githubSummary } from "../../src/core/github";
import type { Finding, Severity } from "../../src/core/types";

function f(severity: Severity, line = 1, extra: Partial<Finding> = {}): Finding {
  return {
    ruleId: `r.${severity}`,
    severity,
    message: "Rule name",
    match: "x",
    location: { kind: "text", line, col: 2, endLine: line, endCol: 5, offset: 0, endOffset: 3 },
    ...extra,
  };
}

const entry = (findings: Finding[], over: object = {}) => ({ path: "docs/a.md", pack: "prose-en", score: 10, findings, older: 0, ...over });

test("maps severities to workflow commands with position and title", () => {
  const out = githubAnnotations([entry([f("error"), f("warn"), f("info")])]).split("\n");
  expect(out[0]).toBe('::error file=docs/a.md,line=1,col=2,endLine=1,endColumn=5,title=r.error::Rule name: "x"');
  expect(out[1].startsWith("::warning file=docs/a.md,")).toBe(true);
  expect(out[2].startsWith("::notice file=docs/a.md,")).toBe(true);
});

test("escapes message data and property values", () => {
  const out = githubAnnotations([entry([f("warn", 1, { message: "50% a\r\nb", match: "c,d" })], { path: "d:e,f.md" })]);
  expect(out).toContain("file=d%3Ae%2Cf.md,");
  expect(out).toContain('::50%25 a%0D%0Ab: "c,d"');
});

test("stdin and a PR body carry no file", () => {
  expect(githubAnnotations([entry([f("warn")], { path: "<stdin>" })])).toStartWith("::warning line=1,");
  expect(githubAnnotations([entry([f("warn")], { path: "/tmp/body", pack: "pr" })])).toStartWith("::warning line=1,");
  expect(githubAnnotations([entry([f("warn")], { path: "git:HEAD", pack: "commit" })])).toStartWith("::warning line=1,");
});

test("errors print first, then warnings, then notices", () => {
  const out = githubAnnotations([entry([f("info")]), entry([f("warn"), f("error")], { path: "b.md" })]).trim().split("\n");
  expect(out.map((l) => l.split(" ")[0])).toEqual(["::error", "::warning", "::notice"]);
});

test("summary has a table row per entry and every finding under its file", () => {
  const s = githubSummary([entry([f("warn", 3)], { older: 12 }), entry([], { path: "b|c.md", score: 0 })], ["x.png: missing, skipped"]);
  expect(s).toContain("| docs/a.md | prose-en | 10 | 1 |");
  expect(s).toContain("| b\\|c.md | prose-en | 0 | 0 |");
  expect(s).toContain("### docs/a.md");
  expect(s).toContain("r.warn");
  expect(s).toContain("3:2");
  expect(s).toContain("12 older findings, not counted");
  expect(s).toContain("x.png: missing, skipped");
  expect(s).not.toContain("only in this summary");
});

test("summary says when a level has more than 10 annotations", () => {
  const many = Array.from({ length: 11 }, (_, i) => f("warn", i + 1));
  expect(githubSummary([entry(many)], [])).toContain("only in this summary");
  expect(githubSummary([entry(many.slice(1))], [])).not.toContain("only in this summary");
});

const CLI = join(import.meta.dir, "../../src/cli.ts");

function run(args: string[], env: Record<string, string> = {}) {
  const d = mkdtempSync(join(tmpdir(), "ks-gh-"));
  writeFileSync(join(d, "a.md"), "a \u2014 b\n");
  const p = Bun.spawnSync(["bun", CLI, ...args], { cwd: d, stdin: Buffer.from(""), env: { ...process.env, GITHUB_STEP_SUMMARY: "", ...env } });
  return { d, code: p.exitCode, out: p.stdout.toString(), err: p.stderr.toString() };
}

test("check --format github prints annotations and appends the summary", () => {
  const sum = join(mkdtempSync(join(tmpdir(), "ks-sum-")), "summary.md");
  writeFileSync(sum, "before");
  const r = run(["check", "--format", "github", "a.md", "missing.md"], { GITHUB_STEP_SUMMARY: sum });
  expect(r.code).toBe(2);
  expect(r.out).toContain("file=a.md,line=1");
  expect(r.out).toContain("title=prose.en.em-dash");
  const s = readFileSync(sum, "utf8");
  expect(s.startsWith("before\n")).toBe(true);
  expect(s).toContain("| a.md |");
  expect(s).toContain("missing.md");
});

test("--format json matches --json and an unknown format is a usage error", () => {
  expect(run(["check", "--format", "json", "a.md"]).out).toBe(run(["check", "--json", "a.md"]).out);
  expect(run(["check", "--format", "xml", "a.md"]).code).toBe(2);
  const both = run(["check", "--json", "--format", "xml", "a.md"]);
  expect(both.code).toBe(2);
  expect(both.err).toContain('unknown --format "xml"');
});

test("summary breaks @ so a path cannot mention a user", () => {
  const s = githubSummary([entry([f("warn")], { path: "@alice/a.md" })], ["@bob.md: missing, skipped"]);
  expect(s).not.toMatch(/@(alice|bob)/);
  expect(s).toContain("@​alice/a.md");
});
