import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import type { Pack } from "../core/types";
import { EXT } from "./source/index";

const PROSE = new Set([".md", ".mdx", ".markdown", ".txt"]);
const SKIP_DIRS = new Set(["node_modules", "vendor", "target", "dist", "build", ".terraform"]);
const GENERATED = /Code generated.*DO NOT EDIT|@generated/is;

function listFiles(dir: string): string[] {
  try {
    const out = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { cwd: dir, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 });
    return out.toString().split("\0").filter(Boolean).map((f) => join(dir, f));
  } catch {
    // git missing or not a work tree: plain walk
    return walk(dir);
  }
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return e.name.startsWith(".") || SKIP_DIRS.has(e.name) ? [] : walk(join(dir, e.name));
    return e.isFile() ? [join(dir, e.name)] : [];
  });
}

function isGenerated(path: string): boolean {
  if (/\.min\.js$|\.pb\.go$/.test(path)) return true;
  try {
    const head = readFileSync(path, "utf8").split("\n", 5).join("\n");
    return GENERATED.test(head);
  } catch {
    return false;
  }
}

export function expandPaths(paths: string[], cwd: string, pack?: Pack): string[] {
  const wantSource = !pack || pack.inputKinds.includes("source");
  const wantProse = !pack || !pack.inputKinds.includes("source");
  return paths.flatMap((p) => {
    const abs = resolve(cwd, p);
    if (p === "-" || !statSync(abs, { throwIfNoEntry: false })?.isDirectory()) return [p];
    return listFiles(abs)
      .filter((f) => {
        const ext = extname(f).toLowerCase();
        return ((wantSource && Object.hasOwn(EXT, ext)) || (wantProse && PROSE.has(ext))) && !isGenerated(f);
      })
      .map((f) => (p.startsWith("/") ? f : join(p, f.slice(abs.length + 1))));
  });
}
