import type { Finding, Input, Severity } from "./types";

const WEIGHT: Record<Severity, number> = { error: 10, warn: 4, info: 1 };
const WORD_FLOOR = 50;

export function wordCount(text: string): number {
  return text.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
}

// Weighted findings per 1,000 words, floored at 50 words so one-liners do not explode, capped at 100.
// Source files count code words too, so a file with few comments is not judged as a one-liner.
export function score(findings: Finding[], input: Input): number {
  const sum = findings.reduce((s, f) => s + WEIGHT[f.severity], 0);
  const words = Math.max(WORD_FLOOR, wordCount(input.kind === "source" ? input.text : input.masked));
  return Math.min(100, Math.round((sum * 1000) / words));
}
