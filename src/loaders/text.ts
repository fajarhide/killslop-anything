import { maskText } from "../core/mask";
import type { TextInput } from "../core/types";
import { detectSourceLang, loadSource } from "./source";
import type { Lang } from "./source/langs";

const MD_EXT = /\.(md|mdx|markdown)$/i;
const MD_HINT = /^(#{1,6} |```|~~~)/m;

export function loadText(source: { path?: string; text: string; kind?: TextInput["kind"]; lang?: Lang }): TextInput {
  const lang = source.kind === "git-message" ? undefined : (source.lang ?? detectSourceLang(source.path, source.text));
  if (lang) return loadSource(source, lang);
  const format = (source.path && MD_EXT.test(source.path)) || MD_HINT.test(source.text) ? "markdown" : "plain";
  return {
    kind: source.kind === "git-message" ? "git-message" : "text",
    path: source.path,
    text: source.text,
    format,
    masked: maskText(source.text, format),
  };
}
