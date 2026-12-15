import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadCommitFile, loadGitMessage } from "../../src/loaders/git";

test("loadCommitFile drops git comment lines and keeps the rest", () => {
  const dir = mkdtempSync(join(tmpdir(), "ks-"));
  const p = join(dir, "COMMIT_EDITMSG");
  writeFileSync(p, "Fix login\n\nBody line\n# Please enter the commit message\n# On branch main\n");
  const i = loadCommitFile(p);
  expect(i.kind).toBe("git-message");
  expect(i.text).toBe("Fix login\n\nBody line\n");
  expect(i.path).toBe(p);
});

test("loadGitMessage reads a commit message by ref", () => {
  const dir = mkdtempSync(join(tmpdir(), "ks-"));
  const git = (...a: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...a], { cwd: dir });
  git("init", "-q");
  git("commit", "-q", "--allow-empty", "-m", "Add cache\n\nThis commit adds a cache.");
  const i = loadGitMessage("HEAD", dir);
  expect(i.kind).toBe("git-message");
  expect(i.text.trim()).toBe("Add cache\n\nThis commit adds a cache.");
  expect(i.format).toBe("plain");
});

test("loadGitMessage throws on a bad ref", () => {
  const dir = mkdtempSync(join(tmpdir(), "ks-"));
  execFileSync("git", ["init", "-q"], { cwd: dir });
  expect(() => loadGitMessage("nope", dir)).toThrow();
});
