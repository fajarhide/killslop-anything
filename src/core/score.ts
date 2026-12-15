import type { Finding, Input, Severity } from "./types";

const WEIGHT: Record<Severity, number> = { error: 10, warn: 4, info: 1 };
const WORD_FLOOR = 50;

const HAN_RUN = /\p{Script=Han}+/gu;
let segmenter: { ctor: unknown; seg: Intl.Segmenter } | undefined;

// Han runs count dictionary words from Intl.Segmenter, or one per character when it is missing.
function hanWords(run: string): number {
  const ctor = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (!ctor) return [...run].length;
  if (segmenter?.ctor !== ctor) segmenter = { ctor, seg: new ctor("zh", { granularity: "word" }) };
  let n = 0;
  for (const s of segmenter.seg.segment(run)) if (s.isWordLike) n++;
  return n;
}

export function wordCount(text: string): number {
  let n = 0;
  for (const run of text.match(HAN_RUN) ?? []) n += hanWords(run);
  return n + (text.replace(HAN_RUN, " ").match(/[\p{L}\p{N}]+/gu)?.length ?? 0);
}

// Weighted findings per 1,000 words, floored at 50 words so one-liners do not explode, capped at 100.
// Source files count code words too, so a file with few comments is not judged as a one-liner.
export function score(findings: Finding[], input: Input): number {
  const sum = findings.reduce((s, f) => s + WEIGHT[f.severity], 0);
  const words = Math.max(WORD_FLOOR, wordCount(input.kind === "source" ? input.text : input.masked));
  return Math.min(100, Math.round((sum * 1000) / words));
}
