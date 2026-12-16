import { createTwoFilesPatch } from "diff";
import { check } from "./run";
import { score } from "./score";
import type { Pack, TextInput } from "./types";

const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const RESET = "\x1b[0m";

function paint(line: string): string {
  if (line.startsWith("+") && !line.startsWith("+++")) return GREEN + line + RESET;
  if (line.startsWith("-") && !line.startsWith("---")) return RED + line + RESET;
  return line;
}

export function renderDiff(before: TextInput, after: TextInput, packs: Pack[], opts: { color: boolean }): string {
  const fb = check(before, packs);
  const fa = check(after, packs);
  const patch = createTwoFilesPatch(before.path ?? "before", after.path ?? "after", before.text, after.text, "", "", { context: 3 });
  const body = patch.split("\n").filter((l) => !l.startsWith("====")).map((l) => (opts.color ? paint(l) : l)).join("\n");
  const fixed = Math.max(0, fb.length - fa.length);
  return `${body.trimEnd()}\nscore ${score(fb, before, packs[0]?.id)} -> ${score(fa, after, packs[0]?.id)} (${fixed} findings fixed)\n`;
}
