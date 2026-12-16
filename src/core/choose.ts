import { basename } from "node:path";
import { detectLanguage } from "../lang";
import { getPack } from "../packs";
import type { Pack, TextInput } from "./types";

// --pack wins, then UI files, then source files (JSX and TSX also get ui), then git messages, then prose by language.
export function choosePacks(input: TextInput, flags: { pack?: string; git?: string }): Pack[] {
  if (flags.pack) return [getPack(flags.pack)];
  if (input.kind === "markup") return [getPack("ui")];
  if (input.kind === "source") return input.path && /\.[jt]sx$/i.test(input.path) ? [getPack("code"), getPack("ui")] : [getPack("code")];
  if (flags.git || input.kind === "git-message" || (input.path && basename(input.path) === "COMMIT_EDITMSG")) return [getPack("commit")];
  return [getPack(`prose-${detectLanguage(input.masked)}`)];
}
