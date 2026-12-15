import { expect, test } from "bun:test";
import { join } from "node:path";

const CLI = join(import.meta.dir, "../src/cli.ts");
const run = (args: string[], stdin = "") => {
  const p = Bun.spawnSync(["bun", CLI, ...args], { stdin: Buffer.from(stdin) });
  return { code: p.exitCode, out: p.stdout.toString() };
};

const BODY =
  "The importer now streams rows instead of loading the whole file, which keeps memory flat on large exports.\n\n" +
  "This PR introduces a new reader.\n";

test("--pack pr skips the subject-line rules on a PR body", () => {
  const ids = JSON.parse(run(["check", "--json", "--pack", "pr", "-"], BODY).out)[0].findings.map((f: { ruleId: string }) => f.ruleId);
  expect(ids).not.toContain("commit.subject-length");
  expect(ids).not.toContain("commit.subject-period");
  expect(ids).toContain("commit.restates-diff");
});

test("--pack commit still checks the subject line", () => {
  const ids = JSON.parse(run(["check", "--json", "--pack", "commit", "-"], BODY).out)[0].findings.map((f: { ruleId: string }) => f.ruleId);
  expect(ids).toContain("commit.subject-length");
});

test("rules --pack pr lists the body rules and no subject rules", () => {
  const out = run(["rules", "--pack", "pr"]).out;
  expect(out).toContain("commit.restates-diff");
  expect(out).toContain("prose.en.em-dash");
  expect(out).not.toMatch(/commit\.(subject-length|subject-period|generic-subject)/);
});
