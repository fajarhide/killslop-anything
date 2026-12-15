import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { applyFixes } from "../src/core/fix";
import { maskText } from "../src/core/mask";
import { check } from "../src/core/run";
import { installHook, uninstallHook } from "../src/hook";
import { loadCommitFile } from "../src/loaders/git";
import { loadText } from "../src/loaders/text";
import { getPack } from "../src/packs";

const CLI = join(import.meta.dir, "../src/cli.ts");
const tmp = () => mkdtempSync(join(tmpdir(), "ks-011-"));
const fixed = (text: string, pack = "prose-en") => {
  const input = loadText({ text });
  return applyFixes(text, check(input, [getPack(pack)])).text;
};

test("a fence indented under a list item is masked, and text after it is not", () => {
  const text = "- step one\n     ```sh\n     we utilize this\n     ```\n- we utilize that\n";
  const masked = maskText(text, "markdown");
  expect(masked).toHaveLength(text.length);
  expect(masked.split("\n")[2].trim()).toBe("");
  expect(masked).toContain("we utilize that");
});

test("a dash at the start of a line is removed, not turned into a comma", () => {
  expect(fixed("Done on Friday.\n\u2014 two days late\n")).toBe("Done on Friday.\ntwo days late\n");
  expect(fixed("Done on Friday.\n\u2013 two days late\n")).toBe("Done on Friday.\ntwo days late\n");
  expect(fixed("Done on Friday \u2014 two days late.\n")).toBe("Done on Friday, two days late.\n");
});

test("UTILIZE keeps its case", () => {
  expect(fixed("WE UTILIZE CACHES.\n")).toBe("WE USE CACHES.\n");
  expect(fixed("Utilize caches.\n")).toBe("Use caches.\n");
});

test("hook install --force backs up a foreign hook and uninstall restores it", () => {
  const dir = tmp();
  execFileSync("git", ["init", "-q"], { cwd: dir });
  const hook = join(dir, ".git/hooks/commit-msg");
  writeFileSync(hook, "#!/bin/sh\necho mine\n", { mode: 0o755 });
  expect(installHook(dir, { block: false, force: true, command: "true" })).toBe("installed");
  expect(readFileSync(hook + ".killslop-backup", "utf8")).toBe("#!/bin/sh\necho mine\n");
  expect(uninstallHook(dir)).toBe("removed");
  expect(readFileSync(hook, "utf8")).toBe("#!/bin/sh\necho mine\n");
  expect(existsSync(hook + ".killslop-backup")).toBe(false);
});

test("one binary file does not stop the other files from being checked", () => {
  const d = tmp();
  writeFileSync(join(d, "b.bin"), Buffer.from([0x61, 0x00, 0x62]));
  writeFileSync(join(d, "a.md"), "We delve into logs.\n");
  const p = Bun.spawnSync(["bun", CLI, "check", join(d, "b.bin"), join(d, "a.md")]);
  expect(p.stdout.toString()).toContain("a.md: score");
  expect(p.stderr.toString()).toContain("binary");
  expect(p.exitCode).toBe(2);
});

test("COMMIT_EDITMSG honours core.commentChar", () => {
  const dir = tmp();
  execFileSync("git", ["init", "-q"], { cwd: dir });
  execFileSync("git", ["config", "core.commentChar", ";"], { cwd: dir });
  const p = join(dir, ".git/COMMIT_EDITMSG");
  writeFileSync(p, "Fix login\n\n#123 is the ticket\n; Please enter the commit message\n");
  expect(loadCommitFile(p).text).toBe("Fix login\n\n#123 is the ticket\n");
});
