// Splits source text into three views of the same length with newlines kept,
// so offsets stay valid (the trick maskText uses for prose):
//   comments: only comment text, code: comments blanked, bare: comments and string contents blanked.

import { LANGS, type Lang, type LangSpec } from "./langs";

export interface Views {
  comments: string;
  code: string;
  bare: string;
}

const CODE = 0;
const COMMENT = 1;
const DELIM = 2; // string or regex delimiter: kept in code and bare
const BODY = 3; // string or regex contents: kept in code only

const REGEX_AFTER = "(,=:[!&|?{};+";
const REGEX_AFTER_WORDS = new Set(["return", "typeof"]);
const isIdent = (ch: string | undefined) => ch !== undefined && /[A-Za-z0-9_$]/.test(ch);

export function scan(text: string, lang: Lang): Views {
  const spec = LANGS[lang];
  const n = text.length;
  const kind = new Uint8Array(n);
  const mark = (from: number, to: number, k: number) => kind.fill(k, from, Math.min(to, n));
  // -1 is a template body, a number >= 0 is the brace depth inside a `${...}`.
  const stack: number[] = [];
  let prev = -1; // last non-space code character, for the regex rule

  // Marks a string from its opening delimiter at `open` (length `openLen`) to `closer`; returns the index after it.
  const str = (open: number, openLen: number, closer: string, escapes: boolean): number => {
    mark(open, open + openLen, DELIM);
    let j = open + openLen;
    while (j < n && !text.startsWith(closer, j)) j += escapes && text[j] === "\\" ? 2 : 1;
    mark(open + openLen, j, BODY);
    mark(j, j + closer.length, DELIM);
    prev = Math.min(j + closer.length, n) - 1;
    return j + closer.length;
  };

  let i = 0;
  while (i < n) {
    const c = text[i]!;
    const top = stack.at(-1);

    if (top === -1) {
      if (c === "\\") mark(i, i + 2, BODY), (i += 2);
      else if (c === "`") mark(i, i + 1, DELIM), stack.pop(), (prev = i++);
      else if (text.startsWith("${", i)) stack.push(0), (prev = i + 1), (i += 2);
      else mark(i, i + 1, BODY), i++;
      continue;
    }
    if (top !== undefined && c === "{") stack[stack.length - 1]!++;
    if (top !== undefined && c === "}") {
      if (top === 0) stack.pop();
      else stack[stack.length - 1]!--;
      prev = i++;
      continue;
    }

    if (spec.line.some((m) => text.startsWith(m, i))) {
      const end = text.indexOf("\n", i);
      mark(i, end < 0 ? n : end, COMMENT);
      i = end < 0 ? n : end;
      continue;
    }
    if (spec.block && text.startsWith(spec.block[0], i)) {
      const j = blockEnd(text, i, spec);
      mark(i, j, COMMENT);
      i = j;
      continue;
    }
    if (spec.template && c === "`") {
      mark(i, i + 1, DELIM);
      stack.push(-1);
      i++;
      continue;
    }
    if (spec.rawString && c === "r" && rawStart(text, i)) {
      const hashes = /^r(#*)"/.exec(text.slice(i, i + 260))![1]!;
      i = str(i, hashes.length + 2, '"' + hashes, false);
      continue;
    }
    if (spec.charOrLifetime && c === "'") {
      const len = text[i + 1] === "\\" ? 0 : (text.codePointAt(i + 1) ?? 0) > 0xffff ? 2 : 1;
      if (len === 0 || text[i + 1 + len] === "'") i = str(i, 1, "'", true);
      else prev = i++;
      continue;
    }
    if (c in spec.quotes) {
      i = str(i, 1, c, spec.quotes[c]!);
      continue;
    }
    if (spec.regex && c === "/" && regexAllowed(text, prev)) {
      const j = regexEnd(text, i);
      if (j > 0) {
        mark(i, i + 1, DELIM);
        mark(i + 1, j, BODY);
        mark(j, j + 1, DELIM);
        prev = j;
        i = j + 1;
        continue;
      }
    }
    if (c !== " " && c !== "\t" && c !== "\n" && c !== "\r") prev = i;
    i++;
  }

  let comments = "";
  let code = "";
  let bare = "";
  for (let k = 0; k < n; k++) {
    const ch = text[k]!;
    const blank = ch === "\n" || ch === "\r" ? ch : " ";
    const t = kind[k];
    comments += t === COMMENT ? ch : blank;
    code += t === COMMENT ? blank : ch;
    bare += t === CODE || t === DELIM ? ch : blank;
  }
  return { comments, code, bare };
}

function blockEnd(text: string, i: number, spec: LangSpec): number {
  const [open, close] = spec.block!;
  let j = i + open.length;
  let depth = 1;
  while (j < text.length) {
    if (spec.nestBlock && text.startsWith(open, j)) depth++, (j += open.length);
    else if (text.startsWith(close, j)) {
      j += close.length;
      if (--depth === 0) return j;
    } else j++;
  }
  return text.length;
}

// r"..." or r#"..."#, also after b; not when r ends an identifier such as `bar"`.
function rawStart(text: string, i: number): boolean {
  const before = text[i - 1] === "b" ? i - 2 : i - 1;
  return !isIdent(text[before]) && /^r#*"/.test(text.slice(i, i + 260));
}

function regexAllowed(text: string, prev: number): boolean {
  if (prev < 0) return true;
  const ch = text[prev]!;
  if (REGEX_AFTER.includes(ch)) return true;
  if (!isIdent(ch)) return false;
  let s = prev;
  while (s > 0 && isIdent(text[s - 1])) s--;
  return REGEX_AFTER_WORDS.has(text.slice(s, prev + 1));
}

// Index of the closing `/`, or -1 when the line ends first (then it was division after all).
function regexEnd(text: string, i: number): number {
  let inClass = false;
  for (let j = i + 1; j < text.length; j++) {
    const ch = text[j];
    if (ch === "\n" || ch === "\r") return -1;
    if (ch === "\\") j++;
    else if (ch === "[") inClass = true;
    else if (ch === "]") inClass = false;
    else if (ch === "/" && !inClass) return j;
  }
  return -1;
}
