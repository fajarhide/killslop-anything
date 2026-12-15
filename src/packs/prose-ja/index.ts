import { finding } from "../../core/rule";
import type { Finding, Input, Pack, Rule } from "../../core/types";
import { citationArtifactRule, customRule, densityRule, emojiHeadingRule, ZH_SENT, zhParagraphs } from "../shared";
import recipe from "./recipe.md" with { type: "text" };

const P = "prose.ja";
const re = (s: string, f = "gm") => new RegExp(s, f);

const REPLY_START = /^[ \t]{0,3}(?:もちろんです|かしこまりました)[！!]/gm;

// True when the last non-blank character before i is a question mark: an answer under a FAQ heading or an interview question.
function afterQuestion(t: string, i: number): boolean {
  while (i > 0 && /\s/.test(t[i - 1]!)) i--;
  return t[i - 1] === "？" || t[i - 1] === "?";
}

// Lines no human article ends or opens with. The 〜幸いです closers live in helpful-closer at info.
const LEFTOVERS = [
  // Only where a reply starts: a FAQ answer after ？ or "A." is a human writing.
  REPLY_START,
  // Inside 「…」 it is quoted speech.
  /(?<!「[^」\n]{0,40})(?:素晴らしい|良い)質問ですね/g,
  /AI言語モデルとして|(?:私|僕|わたし)は(?:一つの)?AIとして/g,
  /私の知識は[^。！？\n]{1,20}?時点(?:まで)?/g,
];

const assistantLeftover = customRule(
  {
    id: `${P}.assistant-leftover`, name: "チャット応答の残り", severity: "warn",
    why: "Chat-assistant phrases left in the text.", howToFix: "Delete them.",
  },
  (input, rule) => {
    const out: Finding[] = [];
    for (const p of LEFTOVERS)
      for (const m of input.masked.matchAll(p)) {
        if (p === REPLY_START && afterQuestion(input.masked, m.index!)) continue;
        const lead = m[0].length - m[0].trimStart().length;
        out.push(finding(rule, input, m.index! + lead, m.index! + m[0].length));
      }
    return out;
  },
);

// A courtesy sentence, from its start to its stop. Prefix and tail are bounded to stay linear.
const CLOSER = re(
  `${ZH_SENT}[ \\t]{0,3}[^。！？.!?\\n]{0,30}?(?:(?:お役に立て|参考にな)れば幸いです|ご質問があれば|ご不明な点があれば|何かお手伝いできることがあれば)[^。！？!?\\n]{0,60}[。！？!?]*`,
);

// True when only blanks sit between i and the end of its paragraph or the text.
function endsParagraph(input: Input, ends: Set<number>, i: number): boolean {
  const t = input.masked;
  while (t[i] === " " || t[i] === "\t") i++;
  const k = t[i] === "\r" ? i + 1 : i;
  return k >= t.length || ends.has(k);
}

const helpfulCloser = customRule(
  {
    id: `${P}.helpful-closer`, name: "締めの定型句", severity: "info",
    why: "A courtesy closer that AI ends almost every answer with.", howToFix: "End on the last real point, or keep it if you would say it yourself.",
  },
  (input, rule) => {
    const out: Finding[] = [];
    const ends = new Set(zhParagraphs(input.masked).map(([, e]) => e));
    for (const m of input.masked.matchAll(CLOSER)) {
      const s = m.index!, e = s + m[0].length;
      if (!endsParagraph(input, ends, e)) continue;
      const lead = m[0].length - m[0].trimStart().length;
      out.push(finding(rule, input, s + lead, e));
    }
    return out;
  },
);

// Spans of the match of `opener` at the start of each paragraph, and the paragraph count.
function openers(masked: string, opener: RegExp): [Array<[number, number]>, number] {
  const paras = zhParagraphs(masked);
  const hits: Array<[number, number]> = [];
  for (const [s, e] of paras) {
    const para = masked.slice(s, e);
    const lead = para.length - para.trimStart().length;
    const m = para.slice(lead).match(opener);
    if (m) hits.push([s + lead, s + lead + m[0].length]);
  }
  return [hits, paras.length];
}

function paragraphOpenerRule(id: string, name: string, why: string, howToFix: string, opener: RegExp): Rule {
  return customRule({ id, name, severity: "info", why, howToFix }, (input, rule) =>
    openers(input.masked, opener)[0].map(([s, e]) => finding(rule, input, s, e)));
}

const seoCloser = paragraphOpenerRule(
  `${P}.seo-closer`, "いかがでしたか", "The SEO-blog sign-off question that adds nothing.", "End the post on the last real point.",
  /^いかがでした(?:か|でしょうか)[？?]?/,
);

const eraOpener = paragraphOpenerRule(
  `${P}.era-opener`, "時代の前置き", "A scene-setting opener that fits any topic.", "Delete it and start with the fact.",
  /^(?:現代社会において|近年[^。！？\n]{0,30}?が注目を集めて(?:います|いる)|[^。！？\n]{1,30}?が急速に進む現代において)/,
);

const firstSecondLast = customRule(
  {
    id: `${P}.first-second-last`, name: "まず 次に 最後に", severity: "info",
    why: "A three-step scaffold that orders points without connecting them.", howToFix: "Keep the steps that are real steps; join the rest.",
  },
  (input, rule) => {
    const out: Finding[] = [];
    for (const [s, e] of zhParagraphs(input.masked)) {
      const para = input.masked.slice(s, e);
      // At a sentence, clause, line or list-item start: 休まず and 読まずに are negatives, まずい means "bad".
      const a = /(?<=(?:^|[。！？.!?」）"')、，,\n])[ \t]{0,3}|(?:^|\n)[ \t]{0,3}(?:[-*+]|\d+[.)])[ \t]{1,3})(?:まず(?![いかく])|第一に)/.exec(para);
      const b = a && /次に|第二に/.exec(para.slice(a.index + a[0].length));
      const bi = b ? a!.index + a![0].length + b.index : -1;
      const c = b && /最後に/.exec(para.slice(bi + b[0].length));
      if (!a || !b || !c) continue;
      const ci = bi + b[0].length + c.index;
      // A まず after 、 with all three steps in one sentence describes an order, as in the Python tutorial's name lookup.
      if (/[、，,][ \t]{0,3}$/.test(para.slice(Math.max(0, a.index - 4), a.index)) && !/[。！？!?]/.test(para.slice(a.index, ci))) continue;
      for (const [i, n] of [[a.index, a[0].length], [bi, b[0].length], [ci, c[0].length]]) out.push(finding(rule, input, s + i, s + i + n));
    }
    return out;
  },
);

// Bars tuned on test/corpus/clean/ja: at least MIN matches and PER_K per 1,000 words, both required.
const MIN = 3, PER_K = 4;
// The gap stays inside one sentence and is bounded so each start scans at most 40 characters.
const GAP = "[^。！？!?\\n]{1,40}?";

const stockPhrase = densityRule(
  {
    id: `${P}.stock-phrase`, name: "定型句", severity: "info",
    why: "Stock phrases that announce a point instead of making it.", howToFix: "Cut the phrase and keep the claim.",
  },
  { patterns: [/と言えるでしょう|と言えます|重要なのは|注目すべきは|することが大切です|結論として|総じて/g], min: MIN, perK: PER_K },
);

const inflatedSignificance = densityRule(
  {
    id: `${P}.inflated-significance`, name: "意義の誇張", severity: "info",
    why: "Claims of importance with nothing behind them.", howToFix: "Name the concrete effect instead.",
  },
  {
    patterns: [/重要な役割を果た[しすせ]|欠かせない存在|大きな可能性を秘めて|新たな時代を切り[開拓]|不可欠です|多岐にわた[るり]|浮き彫りに[しすな]/g],
    min: MIN, perK: PER_K,
  },
);

const notBut = densityRule(
  {
    id: `${P}.not-but`, name: "ではなく…こそ", severity: "info",
    why: "Frames each point against a claim nobody made.", howToFix: "Say the point directly.",
  },
  {
    patterns: [re(`単なる${GAP}ではなく`, "g"), re(`ではなく${GAP}こそ`, "g"), /というよりも(?=[^。！？!?\n])/g],
    min: MIN, perK: PER_K,
  },
);

// A run of dashes is one match, so a single ―― counts once.
const dashDensity = densityRule(
  {
    id: `${P}.dash-density`, name: "ダッシュの多用", severity: "info",
    why: "Dashes used as a rhythm habit.", howToFix: "Keep one where a pause is meant; use 、 or 。 elsewhere.",
  },
  { patterns: [/[\u2014\u2015]+/g], min: MIN, perK: PER_K },
);

const boldLabel = densityRule(
  {
    id: `${P}.bold-label`, name: "太字ラベル", severity: "info",
    why: "A bold label and a colon on every line turns prose into a slide.", howToFix: "Write the points as sentences or a plain list.",
  },
  { patterns: [/^[ \t]{0,6}(?:(?:[-*+]|\d+[.)])[ \t]{1,3})?\*\*[^*\n]{1,12}(?:\*\*[：:]|[：:]\*\*)/gm], min: MIN, perK: PER_K },
);

// また only with a comma after it: または and またがる are not connectors.
const CONNECTOR = /^(?:さらに|加えて|一方で|そのため|結論として|総じて|また(?=[、，,]))/;

const connectorOpener = customRule(
  {
    id: `${P}.connector-opener`, name: "段落頭の接続詞", severity: "info",
    why: "Paragraph after paragraph opens with the same kind of connector.", howToFix: "Vary the openers or drop them.",
  },
  (input, rule) => {
    const [hits, n] = openers(input.masked, CONNECTOR);
    if (hits.length < 3 || hits.length < 0.4 * n) return [];
    return hits.map(([s, e]) => finding(rule, input, s, e));
  },
);

// Five characters before the stop tell しています。 from 表示されます。, and もできます。 from ができます。,
// which the Python tutorial alternates. They miss the stem of most て-forms: 使っています and 持っています share
// っています, so a step list of 〜てください would repeat; list-item lines break the run instead.
// Splitting on stops keeps a long line with no stop linear; a [^。]+[。] scan would retry from every start.
// An ASCII . ends a sentence only before whitespace or the end, so 3.5 stays whole.
const STOP = /[。！？!?]|\.(?=\s|$)/g;
const KEY = 5;
const LIST_ITEM = /^[ \t]{0,6}(?:[-*+][ \t]|\d+[.)][ \t]|・)/;

const endingRepeat = customRule(
  {
    id: `${P}.ending-repeat`, name: "文末の繰り返し", severity: "info",
    why: "Four or more sentences in a row end the same way.", howToFix: "Merge or reorder sentences so the endings vary.",
  },
  (input, rule) => {
    const out: Finding[] = [];
    for (const [s, e] of zhParagraphs(input.masked)) {
      let run: Array<[number, number]> = [], key = "";
      const flush = () => {
        if (run.length >= 4) for (const [a, b] of run) out.push(finding(rule, input, a, b));
        run = [];
      };
      const para = input.masked.slice(s, e);
      let prev = 0, scanned = 0, listLine = LIST_ITEM.test(para.slice(0, 12));
      for (const m of para.matchAll(STOP)) {
        // Blanks before the stop are not part of the ending.
        const body = para.slice(prev, m.index).trimEnd();
        const end = prev + body.length;
        prev = m.index! + 1;
        // Track the start of the sentence's line in one forward pass, so a long line stays linear.
        for (; scanned < end; scanned++) if (para[scanned] === "\n") listLine = LIST_ITEM.test(para.slice(scanned + 1, scanned + 13));
        // Sentences shorter than the key, on a list-item line, or ending in masked inline code never count and break the run.
        let k = body.trim().length >= KEY && !listLine ? body.slice(-KEY) : "";
        if (/\s/.test(k)) k = "";
        if (k !== key) { flush(); key = k; }
        if (k) run.push([s + end - KEY, s + prev]);
      }
      flush();
    }
    return out;
  },
);

const rules: Rule[] = [
  assistantLeftover, helpfulCloser, citationArtifactRule(P, "引用の残り"), emojiHeadingRule(P), seoCloser, firstSecondLast, eraOpener,
  stockPhrase, inflatedSignificance, notBut, connectorOpener, endingRepeat, dashDensity, boldLabel,
];

export const proseJa: Pack = { id: "prose-ja", name: "Prose (Japanese)", lang: "ja", inputKinds: ["text"], rules, recipe };
