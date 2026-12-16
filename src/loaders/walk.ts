import { execFileSync } from "node:child_process";
import { closeSync, lstatSync, openSync, readSync, readdirSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import type { Pack } from "../core/types";
import { EXT } from "./source/index";
import { UI_EXT } from "./text";

const MARKDOWN = new Set([".md", ".mdx", ".markdown"]);
const SKIP_DIRS = new Set(["node_modules", "vendor", "target", "dist", "build", "coverage", ".terraform"]);
const GENERATED = /Code generated.*DO NOT EDIT|@generated/is;

export const skipDir = (n: string) => n.startsWith(".") || SKIP_DIRS.has(n);

function listFiles(dir: string): string[] {
  // Git exports these to hooks; a relative GIT_DIR would make ls-files fail in `dir` and fall back to the plain walk.
  const { GIT_DIR, GIT_WORK_TREE, GIT_INDEX_FILE, ...env } = process.env;
  try {
    const out = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { cwd: dir, env, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 });
    return out
      .toString()
      .split("\0")
      .filter((f) => f && !f.split("/").slice(0, -1).some(skipDir))
      .map((f) => join(dir, f))
      // -c lists tracked files deleted in the work tree; a symlink would let fix --write edit its target.
      .filter((f) => lstatSync(f, { throwIfNoEntry: false })?.isFile());
  } catch {
    // git missing or not a work tree: plain walk
    return walk(dir);
  }
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return skipDir(e.name) ? [] : walk(join(dir, e.name));
    return e.isFile() ? [join(dir, e.name)] : [];
  });
}

function isGenerated(path: string): boolean {
  if (/\.min\.(?:js|css|html)$|\.pb\.go$/.test(path)) return true;
  try {
    const fd = openSync(path, "r");
    try {
      const buf = Buffer.alloc(4096);
      const head = buf.toString("utf8", 0, readSync(fd, buf, 0, 4096, 0)).split("\n", 5).join("\n");
      return GENERATED.test(head);
    } finally {
      closeSync(fd);
    }
  } catch {
    return false;
  }
}

// The test a directory walk applies to one file: a known extension for the pack, and not generated.
export function acceptsPath(path: string, pack?: Pack): boolean {
  const ext = extname(path).toLowerCase();
  if (pack?.id === "ui") return (UI_EXT.has(ext) || ext === ".jsx" || ext === ".tsx") && !isGenerated(path);
  const wantSource = !pack || pack.inputKinds.includes("source");
  const wantProse = !pack || !pack.inputKinds.includes("source");
  // .txt is often data (golden files, requirements.txt, CMakeLists.txt), so only a prose pack takes it.
  const wantTxt = !!pack?.inputKinds.includes("text");
  return ((!pack && UI_EXT.has(ext)) || (wantSource && Object.hasOwn(EXT, ext)) || (wantProse && MARKDOWN.has(ext)) || (wantTxt && ext === ".txt")) && !isGenerated(path);
}

export function expandPaths(paths: string[], cwd: string, pack?: Pack): string[] {
  const out = paths.flatMap((p) => {
    const abs = resolve(cwd, p);
    if (p === "-" || !statSync(abs, { throwIfNoEntry: false })?.isDirectory()) return [p];
    return listFiles(abs)
      .sort()
      .filter((f) => acceptsPath(f, pack))
      .map((f) => (p.startsWith("/") ? f : join(p, f.slice(abs.length + 1))));
  });
  return [...new Set(out)];
}
