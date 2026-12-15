import { expect, test } from "bun:test";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { installHook, uninstallHook } from "../src/hook";

const CMD = `bun ${join(import.meta.dir, "../src/cli.ts")}`;
const G = ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false"];

function repo(): string {
  const dir = mkdtempSync(join(tmpdir(), "ks-hook-"));
  execFileSync("git", ["init", "-q"], { cwd: dir });
  return dir;
}
const hookPath = (dir: string) => join(dir, ".git/hooks/commit-msg");
const commit = (dir: string, msg: string) => spawnSync("git", [...G, "commit", "-q", "--allow-empty", "-m", msg], { cwd: dir, encoding: "utf8" });

test("install writes an executable hook with the marker", () => {
  const dir = repo();
  expect(installHook(dir, { block: false, force: false, command: CMD })).toBe("installed");
  const body = readFileSync(hookPath(dir), "utf8");
  expect(body).toContain("# killslop-anything hook");
  expect(statSync(hookPath(dir)).mode & 0o111).not.toBe(0);
});

test("second install without --force leaves the file byte-identical", () => {
  const dir = repo();
  installHook(dir, { block: false, force: false, command: CMD });
  const before = readFileSync(hookPath(dir));
  expect(installHook(dir, { block: true, force: false, command: CMD })).toBe("exists");
  expect(readFileSync(hookPath(dir)).equals(before)).toBe(true);
});

test("a foreign hook is never overwritten without --force, and survives uninstall", () => {
  const dir = repo();
  writeFileSync(hookPath(dir), "#!/bin/sh\necho mine\n", { mode: 0o755 });
  expect(installHook(dir, { block: false, force: false, command: CMD })).toBe("exists");
  expect(readFileSync(hookPath(dir), "utf8")).toBe("#!/bin/sh\necho mine\n");
  expect(uninstallHook(dir)).toBe("not-ours");
  expect(readFileSync(hookPath(dir), "utf8")).toBe("#!/bin/sh\necho mine\n");
  expect(installHook(dir, { block: false, force: true, command: CMD })).toBe("installed");
  expect(readFileSync(hookPath(dir), "utf8")).toContain("# killslop-anything hook");
});

test("uninstall removes our hook", () => {
  const dir = repo();
  installHook(dir, { block: false, force: false, command: CMD });
  expect(uninstallHook(dir)).toBe("removed");
  expect(existsSync(hookPath(dir))).toBe(false);
});

test("respects core.hooksPath", () => {
  const dir = repo();
  execFileSync("git", ["config", "core.hooksPath", "myhooks"], { cwd: dir });
  installHook(dir, { block: false, force: false, command: CMD });
  expect(existsSync(join(dir, "myhooks/commit-msg"))).toBe(true);
});

test("--block fails a sloppy commit; warn mode lets it through and prints findings", () => {
  const blocked = repo();
  installHook(blocked, { block: true, force: false, command: CMD });
  expect(commit(blocked, "update\n\nDone \u2014 now").status).not.toBe(0);
  const warned = repo();
  installHook(warned, { block: false, force: false, command: CMD });
  const r = commit(warned, "update\n\nDone \u2014 now");
  expect(r.status).toBe(0);
  expect(r.stdout + r.stderr).toContain("commit.generic-subject");
  expect(r.stdout + r.stderr).toContain("prose.en.em-dash");
}, 20000);
