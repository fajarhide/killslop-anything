import { finding } from "../../core/rule";
import type { Finding, Rule, TextInput } from "../../core/types";
import { LANGS } from "../../loaders/source/langs";
import { proseEn } from "../prose-en";
import { customRule, type RuleMeta } from "../shared";

export interface CommentSpan { start: number; end: number; text: string; alone: boolean }

const SOURCE: Rule["appliesTo"] = ["source"];
const P = "code";

const blankBetween = (text: string, from: number, to: number) => /^[ \t]*$/.test(text.slice(from, to));

// One entry per comment, read off the comments view: every comment starts with its marker there.
export function commentSpans(input: TextInput): CommentSpan[] {
  const view = input.masked;
  const block = input.source ? LANGS[input.source.lang].block : undefined;
  const nest = input.source ? LANGS[input.source.lang].nestBlock : false;
  const out: CommentSpan[] = [];
  let i = 0;
  while (i < view.length) {
    if (/\s/.test(view[i]!)) { i++; continue; }
    let end: number;
    if (block && view.startsWith(block[0], i)) {
      let depth = 1;
      end = i + block[0].length;
      while (end < view.length && depth > 0) {
        if (nest && view.startsWith(block[0], end)) depth++, (end += block[0].length);
        else if (view.startsWith(block[1], end)) depth--, (end += block[1].length);
        else end++;
      }
    } else {
      end = view.indexOf("\n", i);
      if (end < 0) end = view.length;
      while (end > i && /\s/.test(view[end - 1]!)) end--;
    }
    const lineStart = input.text.lastIndexOf("\n", i - 1) + 1;
    let lineEnd = input.text.indexOf("\n", end);
    if (lineEnd < 0) lineEnd = input.text.length;
    const alone = blankBetween(input.text, lineStart, i) && /^[ \t]*\r?$/.test(input.text.slice(end, lineEnd));
    out.push({ start: i, end, text: input.text.slice(i, end), alone });
    i = end;
  }
  return out;
}

const TOOL = /^(?:\/\/go:|#!|\/\/\/[ \t]*<reference|(?:\/\/|\/\*+|#)[ \t]*(?:\+build|nolint|shellcheck|eslint-|prettier-ignore|@ts-))/;

export function isToolComment(c: string, isLicenseHeader: boolean): boolean {
  return isLicenseHeader || TOOL.test(c);
}

// The first comment block: the first comment plus the alone comments on the lines right after it.
function headerCount(text: string, spans: CommentSpan[]): number {
  let n = spans.length ? 1 : 0;
  while (n < spans.length && spans[n]!.alone && /^[ \t]*\r?\n[ \t]*$/.test(text.slice(spans[n - 1]!.end, spans[n]!.start))) n++;
  return n;
}

// Comments the comment rules look at: tool directives and the license header are left alone.
export function checkedComments(input: TextInput): CommentSpan[] {
  const spans = commentSpans(input);
  const head = headerCount(input.text, spans);
  const license = spans.slice(0, head).some((s) => /license|copyright|spdx/i.test(s.text));
  return spans.filter((s, k) => !isToolComment(s.text, license && k < head));
}

// Where a comment's prose begins: after the marker on any line of the comment.
const LEAD = String.raw`(?<=^[ \t]{0,40}(?:\/\/[\/!]?|#{1,3}|\/\*[*!]?|\*)[ \t]{0,8})`;

// The phrase ends the comment (or its line in a block comment).
const END = String.raw`(?=[ \t.]{0,8}(?:\*\/)?[ \t]{0,8}\r?$)`;

function phraseRule(meta: RuleMeta, patterns: RegExp[]): Rule {
  const rule = customRule(meta, (input, r) => {
    const out: Finding[] = [];
    for (const c of checkedComments(input))
      for (const p of patterns)
        for (const m of c.text.matchAll(p)) {
          const [s, e] = [c.start + m.index!, c.start + m.index! + m[0].length];
          // Two phrases can match the same words; report them once.
          if (!out.some((f) => f.location.kind === "text" && s < f.location.endOffset && e > f.location.offset)) out.push(finding(r, input, s, e));
        }
    return out;
  });
  return { ...rule, appliesTo: SOURCE };
}

const placeholder = phraseRule(
  { id: `${P}.placeholder`, name: "placeholder for unwritten code", severity: "error",
    why: "A comment standing in for code means the code was never written or was cut out.",
    howToFix: "Write the missing code, or tell the user it is missing." },
  [
    new RegExp(LEAD + String.raw`(?:\.{3}|…)[ \t]*(?:the[ \t]+)?(?:rest|remaining|other|existing|previous|same|unchanged)\b`, "gim"),
    new RegExp(LEAD + String.raw`(?:the[ \t]+)?rest of (?:the )?(?:code|file|function|method|class|implementation|logic|body|module)(?: (?:unchanged|omitted|stays the same))?` + END, "gim"),
    new RegExp(String.raw`\b(?:existing|previous|original|remaining|other) (?:code|logic|methods|functions|implementation) (?:here|goes here|unchanged|stays the same|remains the same|omitted)` + END, "gim"),
    /\b(?:(?:your|the|actual|real) (?:code|logic|implementation) goes here|your (?:code|logic|implementation) here)\b/gi,
    /\b(?:code|logic|implementation|details) (?:omitted|elided|left out) (?:for brevity|here)\b/gi,
  ],
);

// Doc comments name what a declaration holds ("Added keys."), so only plain comments count.
const PLAIN_LEAD = String.raw`(?<=^[ \t]{0,40}(?:\/\/(?![\/!])|#{1,3}|\/\*(?![*!]))[ \t]{0,8})`;

const changeNarration = phraseRule(
  { id: `${P}.change-narration`, name: "comment narrates the edit", severity: "info",
    why: "A comment that tells the story of the change is stale the moment the change lands.",
    howToFix: "Say why the code exists, or delete the comment; the history belongs in the commit." },
  [
    new RegExp(PLAIN_LEAD + String.raw`(?:Added|Updated|Changed|Modified|Fixed|Removed|Refactored|Replaced|Rewrote|Switched|Moved|Renamed|Tweaked)(?=[ \t])` +
      // Not provenance ("Added by", "Moved from"), an adjective ("Fixed columns should"), or API history with a version.
      String.raw`(?![ \t]+(?:in|by|from|for|since|at|during|via)\b)(?![ \t]+\w+[ \t]+(?:should|must|is|are|can|will)\b)(?![^\n]*(?:\bv?\d+\.\d+|#\d))`, "gm"),
    /\b(?:as (?:you )?(?:requested|asked)(?![ \t]+by\b)|per (?:your|the user'?s?) request)\b/gi,
    // "as requested by the user" is a tell, except on a lowercase continuation line that describes behaviour.
    new RegExp(String.raw`(?=[Aa]s requested by (?:the user|you)\b)(?<!^[ \t]{0,40}(?:\/\/[\/!]?|#{1,3}|\/\*[*!]?|\*)[ \t]{0,8}[a-z][^\n]{0,200})[Aa]s requested by (?:the user|you)\b`, "gm"),
    new RegExp(LEAD + String.raw`Now (?:uses|using|it (?:uses|handles|supports|returns))\b`, "gim"),
    // At the start only: mid-sentence it describes a state change ("changed from idle to running").
    new RegExp(LEAD + String.raw`(?:changed|switched) from \S+ to\b`, "gim"),
  ],
);

const assistantVoice = phraseRule(
  { id: `${P}.assistant-voice`, name: "chat voice in a comment", severity: "info",
    why: "Comments that talk to the reader like a chat reply add words and no facts.",
    howToFix: "State the fact plainly, or delete the comment." },
  [
    /\b(?:let['\u2019]s(?![ \t]+encrypt\b)|let us)\b/gi,
    /\bnote that\b/gi,
    /\bThis (?:\w+ ){1,2}(?:is responsible for|serves to|is designed to|takes care of)\b/gi,
    /\b(?:robust(?:ly)?|seamless(?:ly)?|leverag(?:e|es|ed|ing))\b/gi,
    /\bfeel free to\b(?![ \t]+(?:ask|reach out)\b)/gi,
  ],
);

// Phrases from a chat reply that had no comment hits in 27k files of pre-2022 human code.
const assistantSignoff = phraseRule(
  { id: `${P}.assistant-signoff`, name: "chat reply phrase in a comment", severity: "warn",
    why: "Phrases like `hope this helps` or `as you can see` belong to a chat reply; human code comments do not use them.",
    howToFix: "Delete the phrase; keep only the fact the comment needs." },
  [
    /\b(?:as you can see|hope (?:this|that) helps|happy (?:coding|hacking)|let me know if|I hope this|feel free to (?:ask|reach out)|here(?:'s|’s| is) the updated|I(?:'ve|’ve| have) (?:added|updated)|great question|you(?:'re|’re) welcome)\b/gi,
  ],
);

const proseDash = ["prose.en.em-dash", "prose.en.en-dash"].map((id) => proseEn.rules.find((r) => r.id === id)!);
const dashRule: Rule = {
  id: `${P}.dash`, name: "em or en dash in a comment", severity: "warn", appliesTo: SOURCE,
  why: "Em and en dashes in comments read as machine punctuation.",
  howToFix: "Use a full stop or a comma; numeric ranges take a hyphen.",
  detect(input) {
    const spans = checkedComments(input);
    return proseDash
      .flatMap((r) => r.detect(input))
      .filter((f) => f.fix && spans.some((s) => f.fix!.offset >= s.start && f.fix!.offset < s.end))
      .map((f) => ({ ...f, ruleId: dashRule.id, severity: dashRule.severity, message: dashRule.name }));
  },
};

// A path segment named test or tests, or a file named like one, is test code.
const TEST_PATH = /(?:^|[\\/])(?:tests?|benches)[\\/]|(?:^|[\\/])tests?_[^\\/]*$|_tests?\.rs$|(?:^|[\\/])tests?\.rs$/;

const todoMacro: Rule = {
  ...customRule(
    { id: `${P}.todo-macro`, name: "todo!() left in code", severity: "warn",
      why: "todo!() panics at run time; outside tests it marks code that was never written.",
      howToFix: "Write the code, or return an error the caller can handle." },
    (input, rule) => {
      if (input.source?.lang !== "rust") return [];
      const inTest = rustTestCode(input);
      // bare blanks strings, so a "todo!()" in a message is not code.
      return [...input.source.bare.matchAll(/\btodo!\s*[({[]/g)]
        .filter((m) => !inTest(m.index!))
        .map((m) => finding(rule, input, m.index!, m.index! + 5));
    },
  ),
  appliesTo: SOURCE,
};

// Rust test code: a file on a test path, or the inside of a #[cfg(test)] module.
export function rustTestCode(input: TextInput): (i: number) => boolean {
  if (TEST_PATH.test(input.path ?? "")) return () => true;
  const bare = input.source!.bare;
  const skip: Array<[number, number]> = [];
  for (const m of bare.matchAll(/#\[cfg\(test\)\]\s*(?:pub(?:\([^)]*\))?\s+)?mod\s+\w+\s*\{/g)) skip.push([m.index!, blockClose(bare, m.index! + m[0].length)]);
  return (i) => skip.some(([s, e]) => i >= s && i < e);
}

// Offset just past the bracket that closes the one opened before i.
export function blockClose(bare: string, i: number, open = "{", close = "}"): number {
  for (let depth = 1; i < bare.length; i++) {
    if (bare[i] === open) depth++;
    else if (bare[i] === close && --depth === 0) return i + 1;
  }
  return bare.length;
}

// Deletes a comment: its whole line through the line ending when it is alone, else it and the blanks before it.
function deletion(text: string, c: CommentSpan): [number, number] {
  let s = c.start;
  while (!c.alone && (text[s - 1] === " " || text[s - 1] === "\t")) s--;
  if (!c.alone) return [s, c.end];
  const nl = text.indexOf("\n", c.end);
  return [text.lastIndexOf("\n", c.start - 1) + 1, nl < 0 ? text.length : nl + 1];
}

// Rules that match a whole one-line comment; `fix` deletes it.
function wholeCommentRule(meta: RuleMeta, pattern: RegExp, fix: "always" | "alone"): Rule {
  const rule = customRule(meta, (input, r) =>
    checkedComments(input)
      .filter((c) => !c.text.includes("\n") && pattern.test(c.text))
      .map((c) => {
        if (fix === "alone" && !c.alone) return finding(r, input, c.start, c.end);
        const [s, e] = deletion(input.text, c);
        return { ...finding(r, input, c.start, c.end), fix: { offset: s, endOffset: e, replacement: "" } };
      }),
  );
  return { ...rule, appliesTo: SOURCE };
}

const banner = wholeCommentRule(
  { id: `${P}.banner`, name: "separator banner", severity: "info",
    why: "Banners of = or - split a file by hand; the editor's outline already shows its structure.",
    howToFix: "Delete the banner, or move the section into its own file." },
  // A rule of one repeated character, with at most a short title: a title with a colon or a sentence is kept.
  /^(?:\/\/|#|\/\*)[ \t]*([=\-*#~_+\/])\1{2,}(?:[ \t]*[A-Za-z0-9][\w \t&,'\/-]{0,40}?[ \t]*(?:[=\-*#~_+\/]{3,})?)?[ \t]*(?:\*+\/)?$/,
  "alone",
);

const END_KW = "if|else|for|foreach|while|loop|function|func|fn|method|class|switch|case|struct|impl|module|namespace|try|catch|block|interface|trait|match|select";
const endMarker = wholeCommentRule(
  { id: `${P}.end-marker`, name: "end-of-block marker", severity: "info",
    why: "Markers like `// end if` repeat what the closing brace and the indentation already show.",
    howToFix: "Delete the marker; if the block is too long to follow, split it." },
  new RegExp(String.raw`^(?:\/\/+|#+|\/\*+)[ \t]*(?:end|End|END)[ \t]*(?:of[ \t]+(?:the[ \t]+)?)?(?:${END_KW}|${END_KW.toUpperCase()})\b` +
    // Case-sensitive on purpose: a name only counts after function, method or class, and only when it looks like code.
    String.raw`(?:(?<=function|method|class|FUNCTION|METHOD|CLASS)[ \t]+(?:[A-Za-z_$][\w$]*\(\)|[a-z$]*[A-Z_$0-9][\w$]*))?[ \t.;]*(?:\*+\/)?$`),
  "always",
);

const emptyLabel = phraseRule(
  { id: `${P}.empty-label`, name: "label that says nothing", severity: "info",
    why: "A label like `// Main logic` names a section without saying anything about it.",
    howToFix: "Delete it, or say what the code below is for." },
  [
    new RegExp(LEAD + String.raw`(?:the[ \t]+)?(?:(?:main|core|business|helper|utility|misc)[ \t]+(?:logic|functions|methods|code)|helpers?|utilit(?:y|ies)|utils|variables|constants|imports|types|interfaces|initiali[sz]ation|exports|functions|methods|properties|fields|getters(?:[ \t]+and[ \t]+setters)?|globals|global[ \t]+variables|(?:private|public)[ \t]+(?:methods|functions|helpers)|event[ \t]+handlers|main[ \t]+function)[ \t]*:?` + END, "gim"),
  ],
);

const stepPhrases = phraseRule(
  { id: `${P}.step-narration`, name: "numbered step comments", severity: "info",
    why: "`Step 1`, `Step 2` comments narrate the code line by line instead of saying why it is shaped this way.",
    howToFix: "Delete the step labels; keep only a reason the code cannot show." },
  [new RegExp(LEAD + String.raw`step[ \t]*\d+\b`, "gim")],
);
// One numbered step can point to the rest of a flow; two or more narrate it.
const stepNarration: Rule = { ...stepPhrases, detect: (input) => { const f = stepPhrases.detect(input); return f.length >= 2 ? f : []; } };

const VAGUE_VERB = String.raw`improve|refactor|fix|clean[ -]?up|optimi[sz]e|handle|implement|add|update|review|revisit|check|test|finish|complete|rewrite|simplify|tidy`;
const VAGUE_FILL = String.raw`this|it|that|me|later|here|code|logic|properly|eventually|soon|stuff|things|more|better|errors|error[ \t]+handling|edge[ \t]+cases|tests?|performance|maybe|if[ \t]+needed|in[ \t]+(?:the[ \t]+)?future`;
const vagueTodo = phraseRule(
  { id: `${P}.vague-todo`, name: "TODO with no task in it", severity: "info",
    why: "A TODO that says only `improve this` or `later` gives the next reader nothing to act on.",
    howToFix: "Say what is missing and when it matters, link an issue, or do it now." },
  [
    new RegExp(
      LEAD + String.raw`(?:TODO|FIXME|XXX)(?:\((?![^)\n]*\d)[^)\n]*\))?[ \t]*:?[ \t]*(?:(?:${VAGUE_VERB})(?:[ \t]+(?:${VAGUE_FILL}))*|(?:${VAGUE_FILL})(?:[ \t]+(?:${VAGUE_FILL}))*)?` + END,
      "gim",
    ),
  ],
);

// ©, ® and ™ and the plain arrows are Extended_Pictographic too, but they are typography.
const emojiComment = phraseRule(
  { id: `${P}.emoji-comment`, name: "emoji in a comment", severity: "info",
    why: "Emoji in code comments are decoration that tools and greps trip over.",
    howToFix: "Delete the emoji; keep the words." },
  [/(?![©®™↔-↙↩↪])\p{Extended_Pictographic}️?/gu],
);

const STOP = new Set("a an the this that these those to of for in on at by with and or is are be been it its from into as we our then here now".split(" "));
const words = (s: string) =>
  s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/)
    .filter((w) => w && !STOP.has(w)).map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w));
// Code shapes that say a word without spelling it.
const STEMS: Array<[string, RegExp]> = [["increment", /\+\+|\+=/], ["decrement", /\w--|--\w|-=/], ["create", /\b(?:resource|new|make)\b/]];
// Declarations take doc comments, which name what they document on purpose.
const DECL = /^[ \t]*(?:(?:export|default|pub(?:\([^)]*\))?|public|private|protected|static|abstract|final|async|unsafe|extern)[ \t]+)*(?:func|type|fn|struct|enum|trait|impl|class|interface|function|package|mod|namespace)\b|^[ \t]*description[ \t]*=/;
// A comment over an object key or a bare list item labels an entry in a table.
const KEY = /^[ \t]*['"]?[\w$-]+['"]?[ \t]*:(?!:)|^[ \t]*[\w$]+[ \t]*,[ \t]*\r?$/;
// A Go struct field takes a doc comment like any declaration.
const GO_FIELD = /^[ \t]*[A-Z]\w*[ \t]+[\w.*\[\]]+[ \t]*(?:`[^`\n]*`)?[ \t]*\r?$/;

const restating: Rule = { ...customRule(
  { id: `${P}.restating-comment`, name: "comment repeats the next line", severity: "warn",
    why: "A comment that says what the next line says in words adds reading time and goes stale.",
    howToFix: "Delete it, or say why the line is there." },
  (input, r) => {
    const { text, source } = input;
    const lineAt = (i: number): [number, number] => {
      const e = text.indexOf("\n", i);
      return [text.lastIndexOf("\n", i - 1) + 1, e < 0 ? text.length : e];
    };
    const out: Finding[] = [];
    for (const c of checkedComments(input)) {
      // Plain one-line comments only: doc comments, block comments and comment runs are out of scope.
      if (!c.alone || c.text.includes("\n") || !/^(?:\/\/(?![\/!])|#(?!!))/.test(c.text)) continue;
      const body = c.text.replace(/^(?:\/\/|#+)[ \t]*/, "");
      // Two or more plain words: one word is a label, and symbols mean commented-out code.
      if (!/^[A-Za-z][\w'-]*(?:[ \t]+[\w'-]+)+\.?$/.test(body)) continue;
      const [ls, le] = lineAt(c.start);
      if (ls > 0) {
        const [ps, pe] = lineAt(ls - 1);
        if (/\S/.test(input.masked.slice(ps, pe)) && !/\S/.test(source!.code.slice(ps, pe))) continue;
      }
      if (le >= text.length) continue;
      const [ns, ne] = lineAt(le + 1);
      const next = source!.code.slice(ns, ne);
      if (!/\S/.test(next) || DECL.test(next) || KEY.test(next) || (source!.lang === "go" && GO_FIELD.test(next))) continue;
      const said = words(body);
      if (said.length < 1 || said.length > 6) continue;
      const have = new Set(words(next));
      for (const [w, re] of STEMS) if (re.test(next)) have.add(w);
      // Both ways: the comment adds no word, and the line has no name the comment leaves out.
      const bare = source!.bare.slice(ns, ne);
      const covered = new Set([...said, ...(said.includes("create") ? ["resource", "new", "make"] : [])]);
      // A line of literals only has no name to repeat.
      const names = words(bare);
      if (names.length && said.every((w) => have.has(w)) && names.every((w) => covered.has(w) || /^\d+$/.test(w))) out.push(finding(r, input, c.start, c.end));
    }
    return out;
  },
), appliesTo: SOURCE };

export const commentRules: Rule[] = [
  placeholder, todoMacro, changeNarration, assistantVoice, assistantSignoff, dashRule,
  banner, endMarker, emptyLabel, stepNarration, vagueTodo, emojiComment, restating,
];
