import { finding } from "../../core/rule";
import type { Finding, Input, Pack, Rule } from "../../core/types";
import { citationArtifactRule, customRule, emojiHeadingRule, ZH_SENT, zhParagraphs } from "../shared";
import recipe from "./recipe.md" with { type: "text" };

const P = "prose.ja";
const re = (s: string, f = "gm") => new RegExp(s, f);

// Lines no human article ends or opens with. The 〜幸いです closers live in helpful-closer at info.
const LEFTOVERS = [
  // Only where a reply starts: a FAQ answer after ？ or "A." is a human writing.
  /^[ \t]{0,3}(?:もちろんです|かしこまりました)[！!]/gm,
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

// Flags the match of `opener` at the start of each paragraph.
function paragraphOpenerRule(id: string, name: string, why: string, howToFix: string, opener: RegExp): Rule {
  return customRule({ id, name, severity: "info", why, howToFix }, (input, rule) => {
    const out: Finding[] = [];
    for (const [s, e] of zhParagraphs(input.masked)) {
      const para = input.masked.slice(s, e);
      const lead = para.length - para.trimStart().length;
      const m = para.slice(lead).match(opener);
      if (m) out.push(finding(rule, input, s + lead, s + lead + m[0].length));
    }
    return out;
  });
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
      // Only at a sentence, clause or line start: 休まず and 読まずに are negatives, まずい means "bad".
      const a = /(?<=^|[。！？.!?」）"')、，,\n][ \t]{0,3})(?:まず(?![いかく])|第一に)/.exec(para);
      const b = a && /次に|第二に/.exec(para.slice(a.index + a[0].length));
      const bi = b ? a!.index + a![0].length + b.index : -1;
      const c = b && /最後に/.exec(para.slice(bi + b[0].length));
      if (!a || !b || !c) continue;
      const ci = bi + b[0].length + c.index;
      for (const [i, n] of [[a.index, a[0].length], [bi, b[0].length], [ci, c[0].length]]) out.push(finding(rule, input, s + i, s + i + n));
    }
    return out;
  },
);

const rules: Rule[] = [
  assistantLeftover, helpfulCloser, citationArtifactRule(P, "引用の残り"), emojiHeadingRule(P), seoCloser, firstSecondLast, eraOpener,
];

export const proseJa: Pack = { id: "prose-ja", name: "Prose (Japanese)", lang: "ja", inputKinds: ["text"], rules, recipe };
