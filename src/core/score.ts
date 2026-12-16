import type { Finding, Input, Severity } from "./types";

const WEIGHT: Record<Severity, number> = { error: 10, warn: 4, info: 1 };
const WORD_FLOOR = 50;

const CJK_RUN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ーｰ]+/gu;
const KANA = /[\p{Script=Hiragana}\p{Script=Katakana}ーｰ]/u;
const segmenters = new Map<string, { ctor: unknown; seg: Intl.Segmenter }>();

// CJK runs count dictionary words from Intl.Segmenter (ja when the run has kana, else zh), or one per character when it is missing.
function cjkWords(run: string): number {
  const ctor = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (!ctor) return [...run].length;
  const lang = KANA.test(run) ? "ja" : "zh";
  let s = segmenters.get(lang);
  if (s?.ctor !== ctor) segmenters.set(lang, (s = { ctor, seg: new ctor(lang, { granularity: "word" }) }));
  let n = 0;
  for (const w of s.seg.segment(run)) if (w.isWordLike) n++;
  return n;
}

export function wordCount(text: string): number {
  let n = 0;
  for (const run of text.match(CJK_RUN) ?? []) n += cjkWords(run);
  return n + (text.replace(CJK_RUN, " ").match(/[\p{L}\p{N}]+/gu)?.length ?? 0);
}

// Weighted findings per 1,000 words, floored at 50 words so one-liners do not explode, capped at 100.
// Source files count code words too, so a file with few comments is not judged as a one-liner.
// The ui pack scores only a cluster: 20 per distinct other ui rule, so lone info findings stay at 0.
export function score(findings: Finding[], input: Input, packId?: string): number {
  if (packId === "ui") {
    const cluster = findings.find((f) => f.ruleId === "ui.cluster");
    if (!cluster) return 0;
    // D comes from the cluster's own contributors when it has them, so a line range that keeps the cluster keeps its score.
    const ids = cluster.contributors?.map((c) => c.ruleId) ?? findings.map((f) => f.ruleId);
    return Math.min(100, 20 * new Set(ids.filter((id) => id.startsWith("ui.") && id !== "ui.cluster")).size);
  }
  const sum = findings.reduce((s, f) => s + WEIGHT[f.severity], 0);
  const words = Math.max(WORD_FLOOR, wordCount(input.kind === "source" ? input.text : input.masked));
  return Math.min(100, Math.round((sum * 1000) / words));
}
