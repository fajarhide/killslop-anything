import { execFileSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const MARKER = "# killslop-anything hook";
const BACKUP = ".killslop-backup";
const DEFAULT_COMMAND = 'if command -v killslop >/dev/null 2>&1; then killslop "$@"; else npx --yes killslop-anything "$@"; fi';

function hookFile(repoDir: string): string {
  const rel = execFileSync("git", ["rev-parse", "--git-path", "hooks/commit-msg"], { cwd: repoDir, encoding: "utf8" }).trim();
  return resolve(repoDir, rel);
}

function script(block: boolean, command?: string): string {
  const run = command ? `${command} check --pack commit "$1"` : `ks() { ${DEFAULT_COMMAND}; }\nks check --pack commit "$1"`;
  return `#!/bin/sh\n${MARKER}\n${run}\n${block ? "exit $?" : "exit 0"}\n`;
}

// command is for tests and local installs; by default the hook finds killslop on PATH or runs it with npx.
export function installHook(repoDir: string, opts: { block: boolean; force: boolean; command?: string }): "installed" | "exists" {
  const path = hookFile(repoDir);
  if (existsSync(path) && !opts.force) return "exists";
  // Keep the first foreign hook we replace; uninstall puts it back.
  if (existsSync(path) && !readFileSync(path, "utf8").includes(MARKER) && !existsSync(path + BACKUP)) copyFileSync(path, path + BACKUP);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, script(opts.block, opts.command));
  chmodSync(path, 0o755);
  return "installed";
}

export function uninstallHook(repoDir: string): "removed" | "not-ours" {
  const path = hookFile(repoDir);
  if (!existsSync(path) || !readFileSync(path, "utf8").includes(MARKER)) return "not-ours";
  unlinkSync(path);
  if (existsSync(path + BACKUP)) renameSync(path + BACKUP, path);
  return "removed";
}
