import type { Location } from "./types";

// 1-based line and column for a UTF-16 offset range.
export function textLocation(text: string, offset: number, endOffset: number): Location {
  const at = (o: number) => {
    const before = text.slice(0, o);
    const line = before.split("\n").length;
    const col = o - (before.lastIndexOf("\n") + 1) + 1;
    return { line, col };
  };
  const s = at(offset);
  const e = at(endOffset);
  return { kind: "text", line: s.line, col: s.col, endLine: e.line, endCol: e.col, offset, endOffset };
}
