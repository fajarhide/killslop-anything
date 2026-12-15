import { maskText } from "../core/mask";
import type { TextInput } from "../core/types";

const MD_EXT = /\.(md|mdx|markdown)$/i;
const MD_HINT = /^(#{1,6} |```|~~~)/m;

export function loadText(source: { path?: string; text: string; kind?: "text" | "git-message" }): TextInput {
  const format = (source.path && MD_EXT.test(source.path)) || MD_HINT.test(source.text) ? "markdown" : "plain";
  return {
    kind: source.kind ?? "text",
    path: source.path,
    text: source.text,
    format,
    masked: maskText(source.text, format),
  };
}
