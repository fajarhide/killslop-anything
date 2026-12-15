import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname } from "node:path";
import type { TextInput } from "../core/types";
import { loadText } from "./text";

export function loadGitMessage(ref: string, cwd: string): TextInput {
  const text = execFileSync("git", ["log", "-1", "--format=%B", ref, "--"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return loadText({ text, kind: "git-message" });
}

// shortcut: core.commentChar=auto is read as "#", which is what git picks unless the message already starts a line with it.
function commentChar(cwd: string): string {
  try {
    const c = execFileSync("git", ["config", "core.commentChar"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    return c && c !== "auto" ? c : "#";
  } catch {
    return "#";
  }
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Drops comment lines the way git does, and everything below the scissors line
// that `git commit -v` adds above the diff.
export function loadCommitFile(path: string): TextInput {
  const raw = readFileSync(path, "utf8");
  const c = commentChar(dirname(path));
  const cut = raw.search(new RegExp(`^${escapeRe(c)} -+ >8 -+$`, "m"));
  const text = (cut === -1 ? raw : raw.slice(0, cut)).split("\n").filter((l) => !l.startsWith(c)).join("\n");
  return loadText({ path, text, kind: "git-message" });
}
