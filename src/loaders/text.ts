import { extname } from "node:path";
import { maskText } from "../core/mask";
import type { TextInput } from "../core/types";
import { detectSourceLang, loadSource } from "./source";
import type { Lang } from "./source/langs";

const MD_EXT = /\.(md|mdx|markdown)$/i;
const MD_HINT = /^(#{1,6} |```|~~~)/m;

export const UI_EXT = new Set([".css", ".scss", ".html", ".htm", ".vue", ".svelte", ".astro"]);
// HTML and CSS block comments; an unclosed one runs to the end. shortcut: SCSS // lines stay, add them if a rule reads masked.
const UI_COMMENT = /<!--[\s\S]*?(?:-->|$)|\/\*[\s\S]*?(?:\*\/|$)/g;

export function loadText(source: { path?: string; text: string; kind?: TextInput["kind"]; lang?: Lang }): TextInput {
  const lang = source.kind === "git-message" ? undefined : (source.lang ?? detectSourceLang(source.path, source.text));
  if (lang) return loadSource(source, lang);
  // An explicit kind (a prose pack forced on an .html file) keeps the file as prose.
  if (source.kind === "markup" || (!source.kind && source.path && UI_EXT.has(extname(source.path).toLowerCase())))
    return { kind: "markup", path: source.path, text: source.text, format: "plain", masked: source.text.replace(UI_COMMENT, (m) => m.replace(/[^\n]/g, " ")) };
  const format = (source.path && MD_EXT.test(source.path)) || MD_HINT.test(source.text) ? "markdown" : "plain";
  return {
    kind: source.kind === "git-message" ? "git-message" : "text",
    path: source.path,
    text: source.text,
    format,
    masked: maskText(source.text, format),
  };
}
