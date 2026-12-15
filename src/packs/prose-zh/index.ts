import { maskCode } from "../../core/mask";
import { finding } from "../../core/rule";
import type { Finding, Pack, Rule } from "../../core/types";
import { customRule, emojiHeadingRule, ZH_SENT, zhParagraphs } from "../shared";
import recipe from "./recipe.md" with { type: "text" };

const P = "prose.zh";
const re = (s: string, f = "gm") => new RegExp(s, f);

// The closing "hope this helps" sentence, Simplified and Traditional, up to its stop. The tail is bounded to stay linear.
const HOPE = re(
  `${ZH_SENT}[ \\t]{0,3}希望(?:[这這]些?(?:内容|內容|信息|資訊|回答|答案)?|以上的?(?:内容|內容|信息|資訊|回答)?)?(?:能|可以)?[对對][你您][们們]?有所?[帮幫]助[^。！？!?\\n]{0,60}[。！？!?]*`,
);
const LEFTOVERS = [
  re(`${ZH_SENT}[当當]然可以[！!]`),
  re(`${ZH_SENT}[你您][说說]得(?:很|非常)?[对對][！!，,。]`),
  re(`${ZH_SENT}[这這]是一?[个個](?:很|非常)?好的(?:问题|問題|观察|觀察)`),
  /作[为為](?:一[个個])?(?:AI|人工智能)(?:[语語]言)?(?:模型|助手)/g,
  /根[据據]我的(?:训练|訓練)(?:数据|數據|資料)/g,
  /我的知[识識](?:截止|更新)/g,
];

const blank = (c: string | undefined) => c === " " || c === "\t";

// The fix deletes the sentence only when it ends with a stop (or the text) and closes its paragraph.
// A sentence that is a whole paragraph takes the break before it, or after it at the start of the text.
function hopeFix(text: string, ends: Set<number>, s: number, e: number): [number, number] | undefined {
  const stopped = /[。！？.!?]$/.test(text.slice(s, e));
  while (blank(text[e]) || text[e] === "\r") e++;
  if (!ends.has(e) && e < text.length) return;
  if (!stopped && e < text.length) return;
  if (s === 0) while (/\s/.test(text[e] ?? "")) e++;
  else if (text[s - 1] === "\n") while (s > 0 && /\s/.test(text[s - 1])) s--;
  return [s, e];
}

const assistantLeftover = customRule(
  {
    id: `${P}.assistant-leftover`, name: "聊天回复残留", severity: "warn",
    why: "Chat-assistant phrases left in the text.", howToFix: "Delete them.",
  },
  (input, rule) => {
    const out: Finding[] = [];
    const ends = new Set(zhParagraphs(input.masked).map(([, e]) => e));
    for (const m of input.masked.matchAll(HOPE)) {
      const s = m.index!, e = s + m[0].length;
      const lead = m[0].length - m[0].trimStart().length;
      const span = hopeFix(input.text, ends, s, e);
      out.push(span ? finding(rule, input, span[0], span[1], "") : finding(rule, input, s + lead, e));
    }
    for (const p of LEFTOVERS) for (const m of input.masked.matchAll(p)) out.push(finding(rule, input, m.index!, m.index! + m[0].length));
    return out;
  },
);

// Runs on the raw text: the masker blanks every URL, and these tokens live in URLs.
// The value ends at any character a URL value cannot continue with: CJK, full-width or closing punctuation, a final dot.
const UTM = /[?&]utm_source=(?:chatgpt\.com|openai(?:\.com)?)(?![\w~%+\-\/=]|\.\w)/g;
const TURN = /(?<![A-Za-z0-9])(?:[\ue200-\ue2ff]?(?:cite)?[\ue200-\ue2ff]?turn\d+(?:search|news|view|fetch|file|image|product|forum|academia)\d+[\ue200-\ue2ff]?)+/g;

const citationArtifact = customRule(
  {
    id: `${P}.citation-artifact`, name: "引用残留", severity: "warn",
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

const ERA = /^在(?:(?:[当當]今|[这這][个個])[^。！？\n]{0,20}?[时時]代(?![码碼])|[^。！？\n]{1,20}?(?:飞速|飛速|迅速|快速|高速|蓬勃)[发發]展的今天)/;

const eraOpener = customRule(
  {
    id: `${P}.era-opener`, name: "时代开场白", severity: "info",
    why: "A scene-setting opener that fits any topic.", howToFix: "Delete it and start with the fact.",
  },
  (input, rule) => {
    const out: Finding[] = [];
    for (const [s, e] of zhParagraphs(input.masked)) {
      const para = input.masked.slice(s, e);
      const lead = para.length - para.trimStart().length;
      const m = para.slice(lead).match(ERA);
      if (m) out.push(finding(rule, input, s + lead, s + lead + m[0].length));
    }
    return out;
  },
);

const firstSecondLast = customRule(
  {
    id: `${P}.first-second-last`, name: "首先 其次 最后", severity: "info",
    why: "A three-step scaffold that orders points without connecting them.", howToFix: "Keep the steps that are real steps; join the rest.",
  },
  (input, rule) => {
    const out: Finding[] = [];
    for (const [s, e] of zhParagraphs(input.masked)) {
      const para = input.masked.slice(s, e);
      const a = para.indexOf("首先");
      const b = a < 0 ? -1 : para.indexOf("其次", a + 2);
      const c = b < 0 ? -1 : para.slice(b + 2).search(/最[后後]|再次|然[后後]/);
      if (c < 0) continue;
      for (const i of [a, b, b + 2 + c]) out.push(finding(rule, input, s + i, s + i + 2));
    }
    return out;
  },
);

const rules: Rule[] = [assistantLeftover, citationArtifact, emojiHeadingRule(P), eraOpener, firstSecondLast];

export const proseZh: Pack = { id: "prose-zh", name: "Prose (Chinese)", lang: "zh", inputKinds: ["text"], rules, recipe };
