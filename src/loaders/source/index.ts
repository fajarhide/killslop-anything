import { extname } from "node:path";
import type { TextInput } from "../../core/types";
import type { Lang } from "./langs";
import { scan } from "./scan";

export const EXT: Record<string, Lang> = {
  ".go": "go",
  ".rs": "rust",
  ".php": "php",
  ".js": "js", ".mjs": "js", ".cjs": "js", ".jsx": "js",
  ".ts": "ts", ".mts": "ts", ".cts": "ts", ".tsx": "ts",
  ".sh": "sh", ".bash": "sh", ".zsh": "sh",
  ".tf": "tf", ".tfvars": "tf",
};

const SHELL_SHEBANG = /^#!\s*(?:\S*\/)?(?:env\s+(?:-\S+\s+)*)?(?:sh|bash|zsh)(?:\s|$)/;

export function detectSourceLang(path: string | undefined, text: string): Lang | undefined {
  const ext = path ? extname(path).toLowerCase() : "";
  if (ext) return EXT[ext];
  return SHELL_SHEBANG.test(text.split("\n", 1)[0]) ? "sh" : undefined;
}

export function loadSource(src: { path?: string; text: string }, lang: Lang): TextInput {
  const { comments, code, bare } = scan(src.text, lang);
  return { kind: "source", path: src.path, text: src.text, format: "plain", masked: comments, source: { lang, code, bare } };
}
