import { basename } from "node:path";
import { detectLanguage } from "../lang";
import { getPack } from "../packs";
import type { Pack, TextInput } from "./types";

// Exactly one pack per input: --pack wins, then source files, then git messages, then prose by language.
export function choosePack(input: TextInput, flags: { pack?: string; git?: string }): Pack {
  if (flags.pack) return getPack(flags.pack);
  if (input.kind === "source") return getPack("code");
  if (flags.git || input.kind === "git-message" || (input.path && basename(input.path) === "COMMIT_EDITMSG")) return getPack("commit");
  return getPack(`prose-${detectLanguage(input.masked)}`);
}
