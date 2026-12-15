import { finding } from "../../core/rule";
import type { Finding, Rule, TextInput } from "../../core/types";
import type { Lang } from "../../loaders/source/langs";
import { customRule, type RuleMeta } from "../shared";
import { blockClose, rustTestCode } from "./comments";

type Source = NonNullable<TextInput["source"]>;

function sourceRule(meta: RuleMeta, langs: Lang[], detect: (input: TextInput, src: Source, r: Rule) => Finding[]): Rule {
  const rule = customRule(meta, (input, r) => (input.source && langs.includes(input.source.lang) ? detect(input, input.source, r) : []));
  return { ...rule, appliesTo: ["source"] };
}

// The contents of the string whose opening delimiter is at q, read off the code view.
function stringAt(src: Source, q: number): string {
  const end = src.bare.indexOf(src.bare[q]!, q + 1);
  return src.code.slice(q + 1, end < 0 ? src.code.length : end);
}

// Offset of the first match of re at or after i, or -1. No slice: a copy of the rest per call is quadratic.
function searchFrom(view: string, re: RegExp, i: number): number {
  const g = new RegExp(re.source, "g");
  g.lastIndex = i;
  return g.exec(view)?.index ?? -1;
}

// The first argument of the call whose "(" ends at i, when it is a string literal.
function firstString(src: Source, i: number): string | undefined {
  const q = searchFrom(src.bare, /\S/, i);
  return /["'`]/.test(src.bare[q] ?? "") ? stringAt(src, q) : undefined;
}

const CONSOLE = /(?<![\w$.])console\s*\.\s*(\w+)\s*\(/g;
const isMarker = (s: string | undefined) => s !== undefined && (/^\[\w+\]/.test(s) || /^(?:here|test|debug)$/i.test(s.trim()));
// warn, error and info are output channels on purpose, so a [Tag] there is a log prefix.
const isDebugCall = (src: Source, m: RegExpMatchArray) =>
  m[1] === "debug" || ((m[1] === "log" || m[1] === "trace") && isMarker(firstString(src, m.index! + m[0].length)));

const debugLeftover = sourceRule(
  { id: "code.debug-leftover", name: "debugging left in", severity: "warn",
    why: "Debugger statements and dump calls are for the session that wrote them, not for the code that ships.",
    howToFix: "Delete the line, or replace it with the project's logger at the right level." },
  ["js", "ts", "rust", "php", "go"],
  (input, src, r) => {
    const { bare } = src;
    const hit = (re: RegExp, keep: (m: RegExpMatchArray) => boolean = () => true) =>
      [...bare.matchAll(re)].filter(keep).map((m) => finding(r, input, m.index!, m.index! + m[0].length));
    switch (src.lang) {
      case "js": case "ts":
        return [
          ...hit(/(?<![\w$.])debugger(?![\w$]|\s*\??\s*:)/g),
          ...hit(CONSOLE, (m) => isDebugCall(src, m)),
        ];
      case "rust": {
        const inTest = rustTestCode(input);
        return hit(/\bdbg!\s*\(/g, (m) => !inTest(m.index!));
      }
      case "go":
        return hit(/\bspew\.Dump\s*\(/g);
      case "php":
        return hit(/(?<![\w$\\>:])(?:var_dump|print_r|dd|dump)\s*\(/g, (m) => {
          if (/function\s+$/.test(bare.slice(Math.max(0, m.index! - 20), m.index!))) return false;
          // A dump() method that hands off to the dump() helper is the feature, not a leftover (Laravel).
          const f = bare.lastIndexOf("function", m.index!);
          const fn = f < 0 ? undefined : /^function\s+(\w+)/.exec(bare.slice(f, f + 80))?.[1];
          if (fn && /^(?:dd|ddd|var_dump)$|^dump/i.test(fn)) return false;
          // print_r($x, true) returns the text instead of printing it, which is how it feeds a logger.
          const args = bare.slice(m.index!, blockClose(bare, m.index! + m[0].length, "(", ")"));
          return !(m[0].startsWith("print_r") && /,\s*true\s*\)$/i.test(args));
        });
      default:
        return [];
    }
  },
);

const debugOutput = sourceRule(
  { id: "code.debug-output", name: "output that may be debugging", severity: "info",
    why: "A plain console.log, a DEBUG print or set -x is often a leftover from finding a bug, though real programs print too.",
    howToFix: "Keep it if the program means to print this; otherwise delete it or use the logger." },
  ["js", "ts", "go", "sh"],
  (input, src, r) => {
    const { bare } = src;
    const at = (m: RegExpMatchArray) => finding(r, input, m.index!, m.index! + m[0].length);
    if (src.lang === "go")
      return [...bare.matchAll(/\bfmt\.Print\w*\s*\(/g)].filter((m) => firstString(src, m.index! + m[0].length)?.startsWith("DEBUG")).map(at);
    if (src.lang === "sh")
      return [...bare.matchAll(/(?<=^[ \t]{0,40}|[;&|][ \t]{0,8})set[ \t]+(?:-[A-Za-z]*x[A-Za-z]*|-o[ \t]+xtrace)\b/gm)].map(at);
    return [...bare.matchAll(CONSOLE)]
      .filter((m) => m[1] === "log" && !isDebugCall(src, m))
      .map(at);
  },
);

// Matched on bare so a string never counts; a body is empty when it holds no code and no comment.
const emptyBody = (input: TextInput, from: number, to: number) => !/\S/.test(input.source!.code.slice(from, to)) && !/\S/.test(input.masked.slice(from, to));

const swallowedError = sourceRule(
  { id: "code.swallowed-error", name: "error caught and dropped", severity: "info",
    why: "An empty catch or a discarded error hides the failure; the next bug report starts with no trace.",
    howToFix: "Handle the error, return it, or log it; if dropping it is right, say why in a comment inside the body." },
  ["js", "ts", "php", "rust", "go"],
  (input, src, r) => {
    const out: Finding[] = [];
    const scan = (re: RegExp, open?: (m: RegExpMatchArray) => number) => {
      for (const m of src.bare.matchAll(re)) {
        const s = m.index!, e = s + m[0].length;
        if (open && !emptyBody(input, open(m), e - 1)) continue;
        out.push(finding(r, input, s, e));
      }
    };
    const brace = (m: RegExpMatchArray) => m.index! + m[0].indexOf("{") + 1;
    if (src.lang === "rust") {
      scan(/\bErr\s*\(\s*_\s*\)\s*=>\s*\{\s*\}/g, brace);
      scan(/\bErr\s*\(\s*_\s*\)\s*=>\s*\(\s*\)/g);
    } else if (src.lang === "go") {
      scan(/\bif\s+err\s*!=\s*nil\s*\{\s*\}/g, brace);
      // A comment on the same line is the reason the error is dropped.
      for (const m of src.bare.matchAll(/^[ \t]*_[ \t]*=[ \t]*err[ \t]*\r?$/gm)) {
        const end = m.index! + m[0].length;
        const lineEnd = input.text.indexOf("\n", end);
        if (!/\S/.test(input.masked.slice(m.index!, lineEnd < 0 ? input.text.length : lineEnd))) out.push(finding(r, input, m.index! + m[0].indexOf("_"), m.index! + m[0].trimEnd().length));
      }
    } else {
      scan(/(?<![\w$.])catch\s*(?:\([^()]*\)\s*)?\{\s*\}/g, brace);
    }
    return out;
  },
);

// Print calls per language; each entry finds the call and the end of its arguments.
const PRINTS: Partial<Record<Lang, RegExp>> = {
  js: CONSOLE,
  ts: CONSOLE,
  go: /\b(?:fmt|log)\.Print\w*\s*\(/g,
  rust: /\b(?:println|print|eprintln)!\s*\(/g,
  sh: /(?<=^[ \t]{0,40}|[;&|({][ \t]{0,8}|\b(?:then|do|else)[ \t]{1,8})(?:echo|printf)\b/gm,
  php: /(?<![\w$\\>:])(?:echo|print|printf)\b/g,
};

// Emoji that render as pictures; text symbols CLIs print on purpose (▶ ✔ ✖ ⚠) only count with the emoji selector.
const EMOJI = /\p{Extended_Pictographic}\uFE0F|\p{Emoji_Presentation}/gu;

const emojiOutput = sourceRule(
  { id: "code.emoji-output", name: "emoji in printed text", severity: "warn",
    why: "Emoji in program output is decoration; it breaks on plain terminals and in logs, and reads as generated.",
    howToFix: "Print words: `done`, `failed`, or a plain status prefix." },
  ["sh", "php", "js", "ts", "go", "rust"],
  (input, src, r) => {
    const { bare, code } = src;
    const out: Finding[] = [];
    for (const m of bare.matchAll(PRINTS[src.lang]!)) {
      const from = m.index! + m[0].length;
      let to: number;
      if (m[0].endsWith("(")) to = blockClose(bare, from, "(", ")");
      else {
        // A statement form runs to the end of the line, or a ; or a pipe (sh, php).
        const stop = searchFrom(bare, src.lang === "php" ? /;|\?>/ : /[;|&\n]/, from);
        to = stop < 0 ? bare.length : stop;
      }
      for (const e of code.slice(from, to).matchAll(EMOJI)) {
        const s = from + e.index!;
        // Only string contents: there the code view keeps the text and the bare view blanks it.
        if (bare[s] !== code[s]) out.push(finding(r, input, s, s + e[0].length));
      }
    }
    return out;
  },
);

const GENERIC = new Set(["name", "value", "id"]);
const tfWords = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && w !== "the" && w !== "a" && w !== "an");

const tfRestating = sourceRule(
  { id: "code.tf-restating-description", name: "description repeats the name", severity: "warn",
    why: "A description that only spells out the variable name tells the reader nothing the name did not.",
    howToFix: "Say what the value is for, what it affects, or which values are valid." },
  ["tf"],
  (input, src, r) => {
    const out: Finding[] = [];
    for (const m of src.code.matchAll(/^[ \t]*(?:variable|output)[ \t]+"([\w-]+)"[ \t]*\{/gm)) {
      const open = m.index! + m[0].length;
      const body = src.code.slice(open, blockClose(src.bare, open));
      const d = /^[ \t]*description[ \t]*=[ \t]*"([^"\n]*)"/m.exec(body);
      if (!d) continue;
      const name = m[1]!.toLowerCase().split(/[_-]+/).filter(Boolean);
      const said = tfWords(d[1]!);
      const extra = said.length - name.length;
      if (name.every((w, k) => said[k] === w) && (extra === 0 || (extra === 1 && GENERIC.has(said.at(-1)!)))) {
        const s = open + d.index! + d[0].indexOf('"');
        out.push(finding(r, input, s, s + d[1]!.length + 2));
      }
    }
    return out;
  },
);

// `export { anyType as any }` renames a binding; it is not a cast.
function inSpecifiers(bare: string, i: number): boolean {
  const open = bare.lastIndexOf("{", i);
  return open > bare.lastIndexOf("}", i) && /\b(?:export|import)(?:[ \t]+type)?\s*$/.test(bare.slice(Math.max(0, open - 20), open));
}

const tsEscapeHatch = sourceRule(
  { id: "code.ts-escape-hatch", name: "type checker turned off", severity: "info",
    why: "@ts-ignore, @ts-nocheck and `as any` switch off the checks TypeScript is there for.",
    howToFix: "Fix the type, narrow it, or use @ts-expect-error with the reason." },
  ["ts"],
  (input, src, r) => {
    const at = (m: RegExpMatchArray) => finding(r, input, m.index!, m.index! + m[0].length);
    return [
      // The opener is checked on a short slice: an unbounded lookbehind is quadratic on the blank code runs.
      ...[...input.masked.matchAll(/@ts-(?:ignore|nocheck)\b/g)].filter((m) => /(?:\/\/|\/\*+)[ \t]{0,20}$/.test(input.masked.slice(Math.max(0, m.index! - 40), m.index!))).map(at),
      ...[...src.bare.matchAll(/\bas[ \t]+any(?![\w$])/g)].filter((m) => !inSpecifiers(src.bare, m.index!)).map(at),
    ];
  },
);

export const codeRules: Rule[] = [debugLeftover, debugOutput, swallowedError, emojiOutput, tfRestating, tsEscapeHatch];
