import type { Location } from "./types";

// Line starts are computed once per text, so many findings on a big file stay linear.
let cached: { text: string; starts: number[] } | undefined;

function lineStarts(text: string): number[] {
  if (cached?.text === text) return cached.starts;
  const starts = [0];
  for (let i = text.indexOf("\n"); i !== -1; i = text.indexOf("\n", i + 1)) starts.push(i + 1);
  cached = { text, starts };
  return starts;
}

function at(starts: number[], o: number) {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= o) lo = mid;
    else hi = mid - 1;
  }
  return { line: lo + 1, col: o - starts[lo] + 1 };
}

// 1-based line and column for a UTF-16 offset range.
export function textLocation(text: string, offset: number, endOffset: number): Location {
  const starts = lineStarts(text);
  const s = at(starts, offset);
  const e = at(starts, endOffset);
  return { kind: "text", line: s.line, col: s.col, endLine: e.line, endCol: e.col, offset, endOffset };
}
