import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import type { TextInput } from "../core/types";
import { loadText } from "./text";

export function loadGitMessage(ref: string, cwd: string): TextInput {
  const text = execFileSync("git", ["log", "-1", "--format=%B", ref, "--"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return loadText({ text, kind: "git-message" });
}

// Drops comment lines the way git does with the default comment char.
export function loadCommitFile(path: string): TextInput {
  const text = readFileSync(path, "utf8").split("\n").filter((l) => !l.startsWith("#")).join("\n");
  return loadText({ path, text, kind: "git-message" });
}
