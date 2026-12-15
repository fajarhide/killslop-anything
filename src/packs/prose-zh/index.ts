import { maskCode } from "../../core/mask";
import { finding } from "../../core/rule";
import type { Finding, Pack, Rule } from "../../core/types";
import { customRule, densityRule, emojiHeadingRule, ZH_SENT, zhParagraphs } from "../shared";
import recipe from "./recipe.md" with { type: "text" };

const P = "prose.zh";
const re = (s: string, f = "gm") => new RegExp(s, f);

// The closing "hope this helps" sentence, Simplified and Traditional, up to its stop. The tail is bounded to stay linear.
// An ASCII dot ends it unless a Latin letter or digit sits on both sides, so v1.2 and example.com stay inside.
const HOPE = re(
  `${ZH_SENT}[ \\t]{0,3}希望(?:[这這]些?(?:内容|內容|信息|資訊|回答|答案)?|以上的?(?:内容|內容|信息|資訊|回答)?)?(?:能|可以)?[对對][你您][们們]?有所?[帮幫]助(?:[^。！？.!?\\n]|(?<=[A-Za-z0-9])\\.(?=[A-Za-z0-9])){0,60}[。！？.!?]*`,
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
  while (blank(text[e])) e++;
  // A CRLF line end is looked past for the checks but kept, so the file keeps its line endings.
  const k = text[e] === "\r" ? e + 1 : e;
  if (!ends.has(k) && k < text.length) return;
  if (!stopped && k < text.length) return;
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

// Tuned on test/corpus/clean/zh: the lowest per-1000-word density that keeps the corpus clean.
// Rules with no corpus file at MIN hits keep PER_K, since the corpus gives no evidence to move it.
const MIN = 3, PER_K = 4;
// The gap stays inside one sentence and is bounded so each start scans at most 40 characters.
const GAP = "[^。！？.!?\\n]{1,40}?";

const notBut = densityRule(
  {
    id: `${P}.not-but`, name: "不是…而是", severity: "info",
    why: "Frames each point against a claim nobody made.", howToFix: "Say the point directly.",
  },
  {
    patterns: [re(`(?:不是|[并並]非|不[仅僅]{2}是)${GAP}而是`, "g"), re(`不只是${GAP}更是`, "g"), re(`[与與]其[说說]${GAP}不如[说說]`, "g")],
    min: MIN, perK: PER_K,
  },
);

const stockPhrase = densityRule(
  {
    id: `${P}.stock-phrase`, name: "套话", severity: "info",
    why: "Stock transitions that announce a point instead of making it.", howToFix: "Cut the phrase and keep the sentence.",
  },
  { patterns: [/值得注意的是|需要指出的是|[总總]而言之|[综綜]上所述|[总總]的[来來][说說]|由此可[见見]|不[难難]看出/g], min: MIN, perK: PER_K },
);

const inflatedSignificance = densityRule(
  {
    id: `${P}.inflated-significance`, name: "夸大意义", severity: "info",
    why: "Claims of importance with nothing behind them.", howToFix: "Name the concrete effect instead.",
  },
  {
    patterns: [
      /至[关關]重要|具有重要意[义義]|意[义義]重大|[发發][挥揮][着著了]?(?:[关關][键鍵]|重要)作用|深入探[讨討]|重塑|令人[叹嘆歎][为為][观觀]止/g,
      /奠定了[^。！？.!?\n]{0,6}?基[础礎]|[开開][启啟啓][^。！？.!?\n]{0,6}?新篇章/g,
    ],
    min: MIN, perK: 1.5,
  },
);

// A run of em dashes is one match; a lone em or en dash is one match.
const dashDensity = densityRule(
  {
    id: `${P}.dash-density`, name: "破折号过多", severity: "info",
    why: "Dashes used as a rhythm habit.", howToFix: "Keep one where a pause is meant; use a comma or full stop elsewhere.",
  },
  { patterns: [/\u2014{2,}|[\u2014\u2013]/g], min: MIN, perK: 10.5 },
);

const boldLabel = densityRule(
  {
    id: `${P}.bold-label`, name: "粗体标签", severity: "info",
    why: "A bold label and a colon on every line turns prose into a slide.", howToFix: "Write the points as sentences or a plain list.",
  },
  { patterns: [/^[ \t]{0,6}(?:(?:[-*+]|\d+[.)])[ \t]{1,3})?\*\*[^*\n]{1,12}(?:\*\*[：:]|[：:]\*\*)/gm], min: MIN, perK: PER_K },
);

const CONNECTOR = /^(?:此外|然而|因此|[与與]此同[时時]|另一方面|[总總]之)/;

const connectorOpener = customRule(
  {
    id: `${P}.connector-opener`, name: "段首连接词", severity: "info",
    why: "Paragraph after paragraph opens with the same kind of connector.", howToFix: "Vary the openers or drop them.",
  },
  (input, rule) => {
    const paras = zhParagraphs(input.masked);
    const hits: Array<[number, number]> = [];
    for (const [s, e] of paras) {
      const para = input.masked.slice(s, e);
      const lead = para.length - para.trimStart().length;
      const m = para.slice(lead).match(CONNECTOR);
      if (m) hits.push([s + lead, s + lead + m[0].length]);
    }
    if (hits.length < 3 || hits.length < 0.4 * paras.length) return [];
    return hits.map(([s, e]) => finding(rule, input, s, e));
  },
);

const rules: Rule[] = [
  assistantLeftover, citationArtifact, emojiHeadingRule(P), eraOpener, firstSecondLast,
  notBut, stockPhrase, inflatedSignificance, connectorOpener, dashDensity, boldLabel,
];

export const proseZh: Pack = { id: "prose-zh", name: "Prose (Chinese)", lang: "zh", inputKinds: ["text"], rules, recipe };
