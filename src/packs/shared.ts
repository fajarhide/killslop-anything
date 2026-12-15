import { maskCode } from "../core/mask";
import { finding } from "../core/rule";
import { wordCount } from "../core/score";
import type { Finding, Input, Rule, Severity } from "../core/types";

// Lookbehind for "start of a sentence": line start (patterns use the m flag), after . ! ? or after a list marker.
// Quantifiers are bounded: masked code is long whitespace runs, and an unbounded \s+ here is quadratic on Node.
export const SENT = String.raw`(?<=^|[.!?]["')\]]?[ \t]{1,3}|^[ \t]{0,6}(?:[-*+]|\d+[.)])[ \t]{1,3})`;

// Chinese counterpart of SENT: text start, line start (m flag), or after a full-width or ASCII stop and optional closing quote.
export const ZH_SENT = String.raw`(?<=^|[。！？.!?][”’」）"')]?)`;

export interface RuleMeta { id: string; name: string; severity: Severity; why: string; howToFix: string }

export function customRule(meta: RuleMeta, detect: (input: Input, rule: Rule) => ReturnType<Rule["detect"]>): Rule {
  const rule: Rule = { ...meta, appliesTo: ["text", "git-message"], detect: (input) => detect(input, rule) };
  return rule;
}

// Paragraphs as [start, end) offsets in the masked text.
export function paragraphs(masked: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  const re = /[^\n]+(?:\n[^\S\n]*[^\s][^\n]*)*/g;
  for (const m of masked.matchAll(re)) if (m[0].trim()) out.push([m.index!, m.index! + m[0].length]);
  return out;
}

function caseLike(original: string, replacement: string): string {
  if (original.length > 1 && original === original.toUpperCase() && original !== original.toLowerCase()) return replacement.toUpperCase();
  return original[0] === original[0].toUpperCase() ? replacement[0].toUpperCase() + replacement.slice(1) : replacement;
}

const atLineEnd = (text: string, i: number) => i >= text.length || text[i] === "\r" || text[i] === "\n";
const atLineStart = (text: string, i: number) => i === 0 || text[i - 1] === "\n";
// A dash that opens a line has no clause before it to join, so it is dropped.
const dashFix = (text: string, s: number, e: number) => (atLineStart(text, s) ? "" : atLineEnd(text, e) ? "," : ", ");

// Each dash in the view with the blanks on both sides, as /[ \t]*\u2014[ \t]*/g would match it. The scan is by hand
// because a leading [ \t]* is retried at every blank, which is quadratic on a masked view's long blank runs.
// Blanks are read from the original text: the view also blanks inline code, URLs and code, which the fix must keep.
function dashSpans(text: string, view: string, dash: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  const blank = (c: string | undefined) => c === " " || c === "\t";
  let last = 0;
  for (let i = view.indexOf(dash); i >= 0; i = view.indexOf(dash, last)) {
    let s = i, e = i + 1;
    while (s > last && blank(text[s - 1])) s--;
    while (blank(text[e])) e++;
    out.push([s, e]);
    last = e;
  }
  return out;
}

export function dashRules(lang: "en" | "id"): Rule[] {
  const em = customRule(
    {
      id: `prose.${lang}.em-dash`, name: "em dash", severity: "error",
      why: "Em dashes used as a rhythm crutch are the most common tell of machine-written prose.",
      howToFix: "Use a full stop, a comma, parentheses for a real aside, or a colon before a list.",
    },
    (input, rule) =>
      dashSpans(input.text, input.masked, "\u2014").map(([s, e]) => finding(rule, input, s, e, dashFix(input.text, s, e))),
  );
  const en = customRule(
    {
      id: `prose.${lang}.en-dash`, name: "en dash", severity: "error",
      why: "En dashes in running text read as machine punctuation.",
      howToFix: "Numeric ranges take a hyphen or 'to'; elsewhere use a comma or a full stop.",
    },
    (input, rule) =>
      dashSpans(input.text, input.masked, "\u2013").map(([s, e]) => {
        const numeric = /\d/.test(input.masked[s - 1] ?? "") && /\d/.test(input.masked[e] ?? "") && e - s === 1;
        return finding(rule, input, s, e, numeric ? "-" : dashFix(input.text, s, e));
      }),
  );
  return [em, en];
}

export { caseLike };

export function emojiHeadingRule(prefix: string): Rule {
  return patternRuleLite(prefix + ".emoji-heading", "emoji in heading", "warn",
    "Decorative emoji in headings is a template look.", "Remove the emoji.",
    /^#{1,6} [^\n]*\p{Extended_Pictographic}[^\n]*/gmu);
}

function patternRuleLite(id: string, name: string, severity: Severity, why: string, howToFix: string, pattern: RegExp): Rule {
  return customRule({ id, name, severity, why, howToFix }, (input, rule) =>
    [...input.masked.matchAll(pattern)].map((m) => finding(rule, input, m.index!, m.index! + m[0].length)));
}

// The last paragraph opens with a recap word. Needs at least two paragraphs.
export function summaryEndingRule(id: string, starters: RegExp, why: string, howToFix: string): Rule {
  return customRule({ id, name: "summary ending", severity: "warn", why, howToFix }, (input, rule) => {
    const ps = paragraphs(input.masked);
    if (ps.length < 2) return [];
    const [s, e] = ps[ps.length - 1];
    const para = input.masked.slice(s, e);
    const lead = para.length - para.trimStart().length;
    const m = para.trimStart().match(starters);
    return m && m.index === 0 ? [finding(rule, input, s + lead, s + lead + m[0].length)] : [];
  });
}

// Chinese text often has no blank lines, so a lone newline separates paragraphs when the text has no blank line.
export function zhParagraphs(masked: string): Array<[number, number]> {
  if (/\n[^\S\n]*\n/.test(masked)) return paragraphs(masked);
  const out: Array<[number, number]> = [];
  for (const m of masked.matchAll(/[^\n]+/g)) if (m[0].trim()) out.push([m.index!, m.index! + m[0].length]);
  return out;
}

// Segmenting a long Chinese text is the slow part, and every density rule that fires asks for the same count.
let lastCount: { text: string; words: number } | undefined;
function cachedWordCount(text: string): number {
  if (lastCount?.text !== text) lastCount = { text, words: wordCount(text) };
  return lastCount.words;
}

// Flags every match of every pattern, but only when the count and the density per 1000 words both reach the bar.
export function densityRule(meta: RuleMeta, opts: { patterns: RegExp[]; min: number; perK: number }): Rule {
  for (const p of opts.patterns) if (!p.global) throw new Error(`rule ${meta.id}: pattern ${p} needs the g flag`);
  return customRule(meta, (input, rule) => {
    const spans: Array<[number, number]> = [];
    for (const p of opts.patterns)
      for (const m of input.masked.matchAll(p)) if (m[0].length) spans.push([m.index!, m.index! + m[0].length]);
    spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    const kept: Array<[number, number]> = [];
    for (const sp of spans) if (!kept.length || sp[0] >= kept[kept.length - 1][1]) kept.push(sp);
    if (kept.length < opts.min || (kept.length * 1000) / Math.max(cachedWordCount(input.masked), 1) < opts.perK) return [];
    return kept.map(([s, e]) => finding(rule, input, s, e));
  });
}

// Runs on the raw text: the masker blanks every URL, and these tokens live in URLs.
// The value ends at any character a URL value cannot continue with: CJK, full-width or closing punctuation, a final dot.
const UTM = /[?&]utm_source=(?:chatgpt\.com|openai(?:\.com)?)(?![\w~%+\-\/=]|\.\w)/g;
const TURN = /(?<![A-Za-z0-9])(?:[\ue200-\ue2ff]?(?:cite)?[\ue200-\ue2ff]?turn\d+(?:search|news|view|fetch|file|image|product|forum|academia)\d+[\ue200-\ue2ff]?)+/g;

export function citationArtifactRule(prefix: string, name = "citation artifact"): Rule {
  const blank = (c: string | undefined) => c === " " || c === "\t";
  return customRule(
    {
      id: `${prefix}.citation-artifact`, name, severity: "warn",
      why: "Tracking tags and citation tokens a chatbot leaves when its answer is pasted.", howToFix: "Remove the parameter or the token.",
    },
    (input, rule) => {
      const { text } = input;
      const code = maskCode(text, input.format);
      const inCode = (i: number) => code[i] !== text[i];
      const out: Finding[] = [];
      for (const m of text.matchAll(UTM)) {
        const s = m.index!;
        if (inCode(s)) continue;
        const e = s + m[0].length;
        // "?utm_source=x&y=1" keeps "?y=1"; "?utm_source=x" and "&utm_source=x" go entirely.
        out.push(m[0][0] === "?" && text[e] === "&" ? finding(rule, input, s, e + 1, "?") : finding(rule, input, s, e, ""));
      }
      for (const m of text.matchAll(TURN)) {
        let s = m.index!;
        if (inCode(s)) continue;
        let e = m.index! + m[0].length;
        while (blank(text[s - 1])) s--;
        // At line start the token takes the blanks after it, so no stray space is left.
        if (s === 0 || text[s - 1] === "\n") while (blank(text[e])) e++;
        out.push(finding(rule, input, s, e, ""));
      }
      return out;
    },
  );
}
