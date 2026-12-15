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
const HTML = 4; // PHP text outside tags: blank in every view

// A string body that can hold `${...}` or a heredoc, an open `${...}`, or PHP's HTML mode.
type Frame =
  | { t: "body"; close: string; esc: boolean; interp: boolean; oneLine: boolean; indent?: string }
  | { t: "interp"; depth: number }
  | { t: "html" };

const REGEX_AFTER = "(,=:[!&|?{};+";
const REGEX_AFTER_WORDS = new Set(["return", "typeof"]);
const isIdent = (ch: string | undefined) => ch !== undefined && /[A-Za-z0-9_$]/.test(ch);

// The tag ends the opener; a body frame with `indent` set is a heredoc closed by the tag alone at line start.
const HEREDOC = {
  sh: /^<<(?<dash>-?)[ \t]*(?<q>['"]?)\\?(?<tag>[A-Za-z_]\w*)\k<q>/,
  php: /^<<<[ \t]*(?<q>['"]?)(?<tag>[A-Za-z_]\w*)\k<q>(?=\r?\n)/,
  tf: /^<<(?<dash>-?)(?<tag>[A-Za-z_]\w*)(?=\r?\n)/,
};

export function scan(text: string, lang: Lang): Views {
  const spec = LANGS[lang];
  const n = text.length;
  const kind = new Uint8Array(n);
  const mark = (from: number, to: number, k: number) => kind.fill(k, from, Math.min(to, n));
  const stack: Frame[] = spec.phpTags ? [{ t: "html" }] : [];
  let pending: Frame[] = []; // heredocs opened on this line; their bodies start after the newline
  let prev = -1; // last non-space code character, for the regex rule

  // Marks a string from its opening delimiter at `open` (length `openLen`) to `closer`; returns the index after it.
  const str = (open: number, openLen: number, closer: string, escapes: boolean, oneLine: boolean): number => {
    mark(open, open + openLen, DELIM);
    let j = open + openLen;
    while (j < n && !text.startsWith(closer, j) && !(oneLine && text[j] === "\n")) j += escapes && text[j] === "\\" ? 2 : 1;
    mark(open + openLen, j, BODY);
    const end = text.startsWith(closer, j) ? j + closer.length : j;
    mark(j, end, DELIM);
    prev = Math.min(end, n) - 1;
    return end;
  };

  let i = 0;
  while (i < n) {
    const c = text[i]!;
    const top = stack.at(-1);

    if (top?.t === "html") {
      const open = text.startsWith("<?=", i) ? 3 : text.slice(i, i + 5).toLowerCase() === "<?php" ? 5 : 0;
      if (open) stack.pop(), (i += open);
      else mark(i, i + 1, HTML), i++;
      continue;
    }
    if (top?.t === "body") {
      const close = top.indent !== undefined ? heredocClose(text, i, top.close, top.indent) : 0;
      if (close) mark(i, close, DELIM), stack.pop(), (prev = close - 1), (i = close);
      else if (top.esc && c === "\\") mark(i, i + 2, BODY), (i += 2);
      else if (top.indent === undefined && text.startsWith(top.close, i)) {
        mark(i, i + top.close.length, DELIM), stack.pop(), (prev = i + top.close.length - 1), (i += top.close.length);
      } else if (top.oneLine && c === "\n") stack.pop();
      else if (top.interp && text.startsWith("${", i)) stack.push({ t: "interp", depth: 0 }), (prev = i + 1), (i += 2);
      else mark(i, i + 1, BODY), i++;
      continue;
    }
    if (top?.t === "interp" && c === "{") top.depth++;
    if (top?.t === "interp" && c === "}") {
      if (top.depth === 0) stack.pop();
      else top.depth--;
      prev = i++;
      continue;
    }
    if (c === "\n" && pending.length) {
      stack.push(...pending.reverse());
      pending = [];
      i++;
      continue;
    }
    if (spec.phpTags && text.startsWith("?>", i)) {
      stack.push({ t: "html" });
      i += 2;
      continue;
    }

    // Shell `\'`, `\"` and `\#` outside quotes are literal characters, not a quote or comment.
    if (spec.shellHash && c === "\\") {
      prev = i + 1;
      i += 2;
      continue;
    }
    if (lineCommentAt(text, i, spec)) {
      let end = text.indexOf("\n", i);
      if (end < 0) end = n;
      const tag = spec.phpTags ? text.indexOf("?>", i) : -1;
      if (tag >= 0 && tag < end) end = tag;
      mark(i, end, COMMENT);
      i = end;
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
      stack.push({ t: "body", close: "`", esc: true, interp: true, oneLine: false });
      i++;
      continue;
    }
    if (spec.heredoc && c === "<" && text[i - 1] !== "<") {
      const m = HEREDOC[spec.heredoc].exec(text.slice(i, i + 260));
      if (m) {
        const g = m.groups!;
        const indent = spec.heredoc === "sh" ? (g.dash ? "\t" : "") : " \t";
        pending.push({ t: "body", close: g.tag!, esc: false, interp: !!spec.interpolate, oneLine: false, indent });
        mark(i, i + m[0].length, DELIM);
        prev = i + m[0].length - 1;
        i += m[0].length;
        continue;
      }
    }
    if (spec.dollarQuote && c === "$" && text[i + 1] === "'") {
      i = str(i, 2, "'", true, false);
      continue;
    }
    if (spec.rawString && c === "r" && rawStart(text, i)) {
      const hashes = /^r(#*)"/.exec(text.slice(i, i + 260))![1]!;
      i = str(i, hashes.length + 2, '"' + hashes, false, false);
      continue;
    }
    if (spec.charOrLifetime && c === "'") {
      const len = text[i + 1] === "\\" ? 0 : (text.codePointAt(i + 1) ?? 0) > 0xffff ? 2 : 1;
      if (len === 0 || text[i + 1 + len] === "'") i = str(i, 1, "'", true, true);
      else prev = i++;
      continue;
    }
    if (c in spec.quotes) {
      const oneLine = !spec.spanLines?.includes(c);
      if (spec.interpolate && c === '"') {
        mark(i, i + 1, DELIM);
        stack.push({ t: "body", close: c, esc: true, interp: true, oneLine });
        prev = i++;
      } else i = str(i, 1, c, spec.quotes[c]!, oneLine);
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
    code += t === COMMENT || t === HTML ? blank : ch;
    bare += t === CODE || t === DELIM ? ch : blank;
  }
  return { comments, code, bare };
}

function lineCommentAt(text: string, i: number, spec: LangSpec): boolean {
  if (!spec.line.some((m) => text.startsWith(m, i)) || spec.notLine?.some((m) => text.startsWith(m, i))) return false;
  if (!spec.shellHash) return true;
  if (i === 0 && text.startsWith("#!")) return false;
  return i === 0 || /[\s;|&()]/.test(text[i - 1]!);
}

// End of a heredoc closing line starting at `i` (optional `indent` chars, then the tag), or 0.
function heredocClose(text: string, i: number, tag: string, indent: string): number {
  if (i > 0 && text[i - 1] !== "\n") return 0;
  let k = i;
  while (k < text.length && indent.includes(text[k]!)) k++;
  return text.startsWith(tag, k) && !isIdent(text[k + tag.length]) ? k + tag.length : 0;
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
