import { finding, patternRule } from "../../core/rule";
import type { Pack, Rule } from "../../core/types";
import { caseLike, customRule, dashRules, paragraphs, SENT } from "../shared";
import recipe from "./recipe.md" with { type: "text" };

const P = "prose.en";
const re = (s: string, f = "gi") => new RegExp(s, f);

const VERB_FIX: Record<string, string> = {
  utilize: "use", utilizes: "uses", utilized: "used", utilizing: "using",
  facilitate: "help", facilitates: "helps", facilitated: "helped", facilitating: "helping",
};

const BANNED = [
  "delve[sd]?", "delving", "foster(?:s|ed|ing)?", "leverag(?:e|es|ed|ing)", "utiliz(?:e|es|ed|ing)", "facilitat(?:e|es|ed|ing)",
  "empower(?:s|ed|ing)?", "streamlin(?:e|es|ed|ing)", "robust", "cutting-edge", "paradigm shift", "game[- ]changer",
  "tapestry", "realm", "beacon", "multifaceted", "meticulous(?:ly)?", "intricate", "paramount", "transformative",
  "elevat(?:e|es|ed|ing)", "embark(?:s|ed|ing)?", "supercharg(?:e|es|ed|ing)", "ever-evolving",
  "harness(?:es|ed|ing)? (?:the|its|their|our|your)",
];

const rules: Rule[] = [
  ...dashRules("en"),
  patternRule({
    id: `${P}.banned-words`, name: "stock AI word", severity: "warn",
    why: "These words show up far more in model output than in human writing and carry little meaning.",
    howToFix: "Use the plain word (use, help, strong) or a concrete fact.",
    patterns: [re(`\\b(?:${BANNED.join("|")})\\b`)],
    fix: (m) => (VERB_FIX[m.toLowerCase()] ? caseLike(m, VERB_FIX[m.toLowerCase()]) : (undefined as unknown as string)),
  }),
  patternRule({
    id: `${P}.binary-contrast`, name: "not X but Y", severity: "warn",
    why: "Setting up a straw man to knock down is a stock rhetorical move of generated text.",
    howToFix: "State Y directly.",
    patterns: [
      re(String.raw`\b(?:it|this|that)['’]?s not [^.!?\n,]{1,40}, (?:but|it['’]s)\b`),
      re(String.raw`\bnot (?:just|only|merely|simply) [^.!?\n]{1,60}?,? but(?: also)?\b`),
      re(String.raw`\b(?:is|was|are|were)n['’]t (?:about |just )?[^.!?\n]{1,50}?[.,;] (?:it|this|that)['’]s\b`),
    ],
  }),
  patternRule({
    id: `${P}.throat-clearing`, name: "throat-clearing opener", severity: "warn",
    why: "Openers like this delay the point.", howToFix: "Delete the opener and start with the claim.",
    patterns: [re(`${SENT}(?:Here['’]s the thing|Let me be clear|I['’]ll be honest|The (?:uncomfortable |hard |simple )?truth is)\\b`, "gim")],
  }),
  patternRule({
    id: `${P}.faux-insight`, name: "faux insight setup", severity: "warn",
    why: "Casts the writer as the lone expert instead of making the claim.", howToFix: "Cut the setup; make the claim.",
    patterns: [re(String.raw`\bwhat most people (?:get wrong|miss|don['’]t (?:realize|know))\b|\bnobody tells you\b|\bthe part (?:everyone|most people) (?:misses|skips|miss|skip)\b`)],
  }),
  patternRule({
    id: `${P}.empty-phrase`, name: "empty phrase", severity: "warn",
    why: "Filler that delays the point.", howToFix: "Delete it and keep the rest of the sentence.",
    patterns: [re(String.raw`\b(?:it['’]s worth noting|it['’]s important to note|at the end of the day|in today['’]s (?:world|landscape|fast-paced world)|in the age of|at its core|let['’]s dive in|without further ado)\b`)],
  }),
  patternRule({
    id: `${P}.in-order-to`, name: "in order to", severity: "info",
    why: "Three words where one works.", howToFix: "Write 'to'.",
    patterns: [/\bin order to\b/gi],
    fix: (m) => caseLike(m, "to"),
  }),
  patternRule({
    id: `${P}.superficial-ing`, name: "trailing -ing analysis", severity: "warn",
    why: "A trailing participle that claims meaning without showing it.", howToFix: "Say what the fact lets the reader do, or cut it.",
    patterns: [/, (?:highlighting|underscoring|showcasing|emphasizing|reflecting|demonstrating|signaling) (?:the|its|their|a|an|how)\b/gi],
  }),
  patternRule({
    id: `${P}.puffery`, name: "importance puffery", severity: "warn",
    why: "Tells the reader something matters instead of showing why.", howToFix: "State the fact and let the reader judge.",
    patterns: [/\b(?:stands as a testament|a testament to|pivotal moment|plays? a (?:vital|crucial|key|pivotal) role|underscores the importance|marks a (?:significant|pivotal) (?:milestone|shift))\b/gi],
  }),
  patternRule({
    id: `${P}.weasel`, name: "weasel attribution", severity: "info",
    why: "A claim with no source.", howToFix: "Name the source or cut the claim.",
    patterns: [/\b(?:experts (?:agree|say)|studies (?:show|suggest)|many (?:argue|believe)|widely regarded as|research shows)\b/gi],
  }),
  customRule(
    { id: `${P}.summary-ending`, name: "summary ending", severity: "warn",
      why: "The reader was just there; a recap adds nothing.", howToFix: "End on the last concrete point or next step." },
    (input, rule) => {
      const ps = paragraphs(input.masked);
      if (ps.length < 2) return [];
      const [s, e] = ps[ps.length - 1];
      const m = input.masked.slice(s, e).match(/^\s*(In conclusion|Ultimately,|Overall,|In summary|To sum up|All in all)/i);
      return m ? [finding(rule, input, s + m.index! + (m[0].length - m[1].length), s + m[0].length)] : [];
    },
  ),
  patternRule({
    id: `${P}.colon-reveal`, name: "colon reveal", severity: "info",
    why: "Fake drama: a label, a colon, then the point.", howToFix: "Write it as one plain sentence.",
    patterns: [/^The (?:best|key|real|secret|catch|kicker|twist) \w+(?: \w+)?: [a-z]|^The (?:best|key|real|secret|catch|kicker|twist): [a-z]/gm, /^The (?:best|real) part: [a-z]/gim],
  }),
  patternRule({
    id: `${P}.rhetorical-setup`, name: "rhetorical setup", severity: "warn",
    why: "A question or tease standing in for the point.", howToFix: "Make the point.",
    patterns: [/\b(?:What if I told you|Think about it:|Plot twist:|Let that sink in)/gi],
  }),
  patternRule({
    id: `${P}.negative-listing`, name: "negative listing", severity: "warn",
    why: "'Not a X. Not a Y. A Z.' is a stock build-up.", howToFix: "Just say Z.",
    patterns: [re(`${SENT}Not an? [^.!?\\n]+[.!?]\\s+Not an? [^.!?\\n]+[.!?]`, "gm")],
  }),
  patternRule({
    id: `${P}.sycophancy`, name: "assistant pleasantry", severity: "warn",
    why: "Chat-assistant filler left in the text.", howToFix: "Delete it.",
    patterns: [re(`${SENT}(?:Great question[!.,]|Certainly!|Absolutely!|Of course!)|\\bI hope this helps\\b`, "gim")],
  }),
  patternRule({
    id: `${P}.emoji-heading`, name: "emoji in heading", severity: "warn",
    why: "Decorative emoji in headings is a template look.", howToFix: "Remove the emoji.",
    patterns: [/^#{1,6} [^\n]*\p{Extended_Pictographic}[^\n]*/gmu],
  }),
  customRule(
    { id: `${P}.bold-sprinkle`, name: "bold sprinkled in a paragraph", severity: "info",
      why: "Bold on many words in one paragraph stops meaning anything.", howToFix: "Keep bold for one term or none." },
    (input, rule) => {
      const out = [];
      for (const [s, e] of paragraphs(input.masked)) {
        const para = input.masked.slice(s, e);
        if (/^\s*(?:[-*+]|\d+[.)])\s/.test(para)) continue;
        const bolds = [...para.matchAll(/\*\*[^*\n]+\*\*/g)];
        if (bolds.length > 2) out.push(finding(rule, input, s + bolds[2].index!, s + bolds[2].index! + bolds[2][0].length));
      }
      return out;
    },
  ),
  patternRule({
    id: `${P}.fake-strong-verb`, name: "serves as", severity: "info",
    why: "A dressed-up 'is'.", howToFix: "Use 'is', or say what it does.",
    patterns: [/\b(?:serves|served|serving|stands|stood) as (?:a|an|the)\b/gi],
  }),
  patternRule({
    id: `${P}.transition-opener`, name: "stock transition", severity: "info",
    why: "Additionally, Furthermore and Moreover stack sentences without connecting them.", howToFix: "Join the sentences or drop the word.",
    patterns: [re(`${SENT}(?:Additionally|Furthermore|Moreover),`, "gm")],
  }),
];

export const proseEn: Pack = { id: "prose-en", name: "Prose (English)", lang: "en", inputKinds: ["text"], rules, recipe };
