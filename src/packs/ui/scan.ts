import type { TextInput } from "../../core/types";
import { scanCss, type UiDecl } from "./css";

export type { UiDecl } from "./css";

export interface UiEl {
  tag: string;
  /** Tailwind variants kept (md:hover:bg-x); use baseClass to strip them. */
  classes: string[];
  classOffsets: Array<[number, number]>;
  attrs: Record<string, string>;
  /** The element's own direct text, trimmed; chunks split by child elements are joined with a space. */
  text: string;
  /** Offset of the first text chunk, -1 when there is no text. */
  textOffset: number;
  line: number;
  offset: number;
  children: UiEl[];
  parent?: UiEl;
}

export interface UiDoc { roots: UiEl[]; all: UiEl[]; decls: UiDecl[] }

/** Strips Tailwind variants and a leading important mark: md:hover:!bg-indigo-600 is bg-indigo-600. */
export function baseClass(c: string): string {
  let depth = 0, cut = 0;
  for (let i = 0; i < c.length; i++) {
    const ch = c[i];
    if (ch === "[" || ch === "(") depth++;
    else if ((ch === "]" || ch === ")") && depth) depth--;
    else if (ch === ":" && !depth) cut = i + 1;
  }
  return c[cut] === "!" ? c.slice(cut + 1) : c.slice(cut);
}

interface Ctx { text: string; doc: UiDoc; lineAt: (o: number) => number }

function context(text: string, doc: UiDoc): Ctx {
  const starts = [0];
  for (let i = text.indexOf("\n"); i >= 0; i = text.indexOf("\n", i + 1)) starts.push(i + 1);
  const lineAt = (o: number) => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid]! <= o) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };
  return { text, doc, lineAt };
}

const isSpace = (c: string | undefined) => c === " " || c === "\n" || c === "\t" || c === "\r" || c === "\f";
const isIdent = (c: string | undefined) => c !== undefined && /[\w$]/.test(c);
const isLetter = (c: string | undefined) => c !== undefined && /[A-Za-z]/.test(c);

// Index after the quote closing the string that opens at i, or `end`; a quote string also stops at a newline.
function skipQuote(text: string, i: number, end = text.length): number {
  const q = text[i];
  let j = i + 1;
  while (j < end && text[j] !== q && (q === "`" || text[j] !== "\n")) j += text[j] === "\\" ? 2 : 1;
  return Math.min(j + 1, end);
}

// Index of the "}" closing the brace opened just before i, aware of strings, templates and comments; EOF if unclosed.
function skipExpr(text: string, i: number): number {
  const stack: string[] = ["}"];
  for (let j = i; j < text.length; j++) {
    const c = text[j], top = stack[stack.length - 1];
    if (top === "`") {
      if (c === "\\") j++;
      else if (c === "`") stack.pop();
      else if (c === "$" && text[j + 1] === "{") { stack.push("}"); j++; }
    } else if (c === '"' || c === "'") j = skipQuote(text, j) - 1;
    else if (c === "`") stack.push("`");
    else if (c === "/" && text[j + 1] === "/") { const e = text.indexOf("\n", j); j = e < 0 ? text.length : e; }
    else if (c === "/" && text[j + 1] === "*") { const e = text.indexOf("*/", j + 2); j = e < 0 ? text.length : e + 1; }
    else if (c === "{") stack.push("}");
    else if (c === "}") { stack.pop(); if (!stack.length) return j; }
  }
  return text.length;
}

interface Attr { name: string; kind: "str" | "expr" | "bare" | "none"; start: number; end: number; nameStart: number }
interface Tag { name: string; attrs: Attr[]; end: number; selfClosing: boolean }

const isNameStop = (c: string) => isSpace(c) || c === "=" || c === ">" || c === "/" || c === "{" || c === '"' || c === "'";

// The tag whose "<" is at i. Values may be quoted, {expressions} or bare; an unclosed tag ends at EOF.
function readTag(text: string, i: number): Tag {
  const n = text.length;
  let j = i + 1;
  while (j < n && /[\w:.-]/.test(text[j]!)) j++;
  const name = text.slice(i + 1, j);
  const attrs: Attr[] = [];
  while (j < n) {
    while (j < n && isSpace(text[j])) j++;
    const c = text[j];
    if (c === undefined) break;
    if (c === ">") return { name, attrs, end: j + 1, selfClosing: false };
    if (c === "/" && text[j + 1] === ">") return { name, attrs, end: j + 2, selfClosing: true };
    if (c === "{") { j = skipExpr(text, j + 1) + 1; continue; }
    let k = j;
    while (k < n && !isNameStop(text[k]!)) k++;
    if (k === j) { j++; continue; }
    const attr: Attr = { name: text.slice(j, k), kind: "none", start: k, end: k, nameStart: j };
    j = k;
    while (j < n && isSpace(text[j])) j++;
    if (text[j] === "=") {
      j++;
      while (j < n && isSpace(text[j])) j++;
      const v = text[j];
      if (v === '"' || v === "'") {
        const e = text.indexOf(v, j + 1);
        Object.assign(attr, { kind: "str", start: j + 1, end: e < 0 ? n : e });
        j = e < 0 ? n : e + 1;
      } else if (v === "{") {
        const e = skipExpr(text, j + 1);
        Object.assign(attr, { kind: "expr", start: j + 1, end: e });
        j = e + 1;
      } else {
        k = j;
        while (k < n && !isSpace(text[k]) && text[k] !== ">") k++;
        Object.assign(attr, { kind: "bare", start: j, end: k });
        j = k;
      }
    }
    attrs.push(attr);
  }
  return { name, attrs, end: n, selfClosing: false };
}

// Whitespace-separated class tokens in text[a, b); {mustache} spans (Svelte) are skipped.
function tokens(text: string, a: number, b: number, el: UiEl): void {
  for (let i = a; i < b; ) {
    if (isSpace(text[i])) { i++; continue; }
    if (text[i] === "{") {
      let depth = 0;
      for (; i < b; i++) {
        if (text[i] === "{") depth++;
        else if (text[i] === "}" && !--depth) { i++; break; }
      }
      continue;
    }
    const s = i;
    while (i < b && !isSpace(text[i]) && text[i] !== "{") i++;
    el.classes.push(text.slice(s, i));
    el.classOffsets.push([s, i]);
  }
}

const HELPERS = new Set(["cn", "clsx", "classNames", "twMerge", "cva"]);

// Classes from a JS expression: a string or static template literal, or every literal inside cn(), clsx() and friends.
function exprClasses(text: string, a: number, b: number, el: UiEl): void {
  let j = a;
  while (j < b && isSpace(text[j])) j++;
  const c = text[j];
  const literal = (q: number) => {
    const e = Math.min(skipQuote(text, q, b), b);
    const close = text[e - 1] === text[q] && e - 1 > q ? e - 1 : e;
    if (text[q] !== "`" || !text.slice(q + 1, close).includes("${")) tokens(text, q + 1, close, el);
    return e;
  };
  if (c === '"' || c === "'" || c === "`") { literal(j); return; }
  let k = j;
  while (k < b && isIdent(text[k])) k++;
  if (!HELPERS.has(text.slice(j, k))) return;
  while (k < b && isSpace(text[k])) k++;
  if (text[k] !== "(") return;
  for (let i = k + 1; i < b; ) {
    const ch = text[i];
    if (ch === '"' || ch === "'" || ch === "`") i = literal(i);
    else if (ch === "/" && text[i + 1] === "/") { const e = text.indexOf("\n", i); i = e < 0 || e > b ? b : e; }
    else if (ch === "/" && text[i + 1] === "*") { const e = text.indexOf("*/", i + 2); i = e < 0 || e > b ? b : e + 2; }
    else i++;
  }
}

// Tailwind arbitrary values, bg-[#F4F1EA] or [mask-type:alpha], read as a declaration.
const ARBITRARY_PROPS: Record<string, string> = {
  bg: "background", shadow: "box-shadow", border: "border-color", rounded: "border-radius",
  from: "--tw-gradient-from", via: "--tw-gradient-via", to: "--tw-gradient-to",
  ring: "--tw-ring-color", fill: "fill", stroke: "stroke", "drop-shadow": "filter",
};

function arbitraryDecl(ctx: Ctx, cls: string, offset: number, end: number): void {
  const base = baseClass(cls);
  let prop: string, value: string;
  if (base.startsWith("[") && base.endsWith("]") && base.includes(":")) {
    const c = base.indexOf(":");
    prop = base.slice(1, c);
    value = base.slice(c + 1, -1);
  } else {
    const open = base.indexOf("-["), close = base.lastIndexOf("]");
    if (open < 0 || close < open) return;
    const prefix = base.slice(base[0] === "-" ? 1 : 0, open);
    value = base.slice(open + 2, close);
    const numeric = /^[\d.]/.test(value);
    prop = prefix === "text" ? (numeric ? "font-size" : "color")
      : prefix === "font" ? (numeric ? "font-weight" : "font-family")
      : ARBITRARY_PROPS[prefix] ?? prefix;
  }
  ctx.doc.decls.push({ selector: `.${cls}`, prop, value: value.replace(/_/g, " "), line: ctx.lineAt(offset), offset, endOffset: end });
}

function element(ctx: Ctx, tag: Tag, offset: number, parent: UiEl | undefined, markup: boolean): UiEl {
  const { text } = ctx;
  const el: UiEl = { tag: tag.name, classes: [], classOffsets: [], attrs: {}, text: "", textOffset: -1, line: ctx.lineAt(offset), offset, children: [], parent };
  for (const a of tag.attrs) {
    el.attrs[a.name] = text.slice(a.start, a.end);
    if (a.name === "class" || a.name === "className") {
      if (a.kind === "expr") exprClasses(text, a.start, a.end, el);
      else tokens(text, a.start, a.end, el);
    } else if ((a.name === ":class" || a.name === "v-bind:class") && a.kind === "str") exprClasses(text, a.start, a.end, el);
    else if (a.name.startsWith("class:") && a.name.length > 6) {
      el.classes.push(a.name.slice(6));
      el.classOffsets.push([a.nameStart + 6, a.nameStart + a.name.length]);
    } else if (markup && a.name === "style" && a.kind !== "expr") scanCss(text, a.start, a.end, ctx.lineAt, ctx.doc.decls, `${tag.name}[style]`);
  }
  el.classes.forEach((c, k) => { if (c.includes("[")) arbitraryDecl(ctx, c, ...el.classOffsets[k]!); });
  if (parent) parent.children.push(el);
  else ctx.doc.roots.push(el);
  ctx.doc.all.push(el);
  return el;
}

function addText(text: string, el: UiEl | undefined, a: number, b: number): void {
  if (!el) return;
  while (a < b && isSpace(text[a])) a++;
  while (b > a && isSpace(text[b - 1])) b--;
  if (a === b) return;
  if (el.textOffset < 0) el.textOffset = a;
  el.text += (el.text ? " " : "") + text.slice(a, b);
}

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

function scanMarkup(ctx: Ctx): void {
  const { text } = ctx;
  const n = text.length;
  const stack: UiEl[] = [];
  let i = 0;
  // Astro frontmatter is code, not markup.
  if (text.startsWith("---")) {
    const e = text.indexOf("\n---", 3);
    if (e >= 0) i = e + 4;
  }
  let textStart = i;
  while (i < n) {
    const lt = text.indexOf("<", i);
    if (lt < 0) break;
    const next = text[lt + 1];
    if (!isLetter(next) && next !== "/" && next !== "!" && next !== "?") { i = lt + 1; continue; }
    addText(text, stack[stack.length - 1], textStart, lt);
    if (text.startsWith("<!--", lt)) {
      const e = text.indexOf("-->", lt + 4);
      i = e < 0 ? n : e + 3;
    } else if (next === "!" || next === "?" || next === "/") {
      const e = text.indexOf(">", lt);
      i = e < 0 ? n : e + 1;
      if (next === "/") {
        const name = text.slice(lt + 2, e < 0 ? n : e).trim().toLowerCase();
        // shortcut: a close tag looks back at most 200 open elements, so mismatched markup stays linear.
        for (let k = stack.length - 1; k >= Math.max(0, stack.length - 200); k--)
          if (stack[k]!.tag.toLowerCase() === name) { stack.length = k; break; }
      }
    } else {
      const tag = readTag(text, lt);
      const el = element(ctx, tag, lt, stack[stack.length - 1], true);
      const lower = tag.name.toLowerCase();
      i = tag.end;
      if ((lower === "script" || lower === "style") && !tag.selfClosing) {
        const close = new RegExp(`</${lower}\\s*>`, "gi");
        close.lastIndex = i;
        const m = close.exec(text);
        if (lower === "style") scanCss(text, i, m ? m.index : n, ctx.lineAt, ctx.doc.decls);
        i = m ? m.index + m[0].length : n;
      } else if (!tag.selfClosing && !VOID.has(lower) && tag.end < n) stack.push(el);
    }
    textStart = i;
  }
  addText(text, stack[stack.length - 1], textStart, n);
}

type Frame = { k: "js"; depth: number; el?: UiEl } | { k: "tpl"; el?: UiEl } | { k: "jsx"; el?: UiEl };

const JSX_AFTER = "(,=?:[{}!&|;>";
const JSX_AFTER_WORD = new Set(["return", "yield", "default", "case"]);
const REGEX_AFTER = "(,=:[!&|?{};";

// One forward pass over JS/TS with an explicit stack of frames: code, template literal, JSX children.
function scanJsx(ctx: Ctx): void {
  const { text } = ctx;
  const n = text.length;
  const stack: Frame[] = [{ k: "js", depth: 0 }];
  let last = -1; // index of the last significant code character
  const wordBefore = (e: number) => {
    let s = e;
    while (s > e - 8 && s >= 0 && isIdent(text[s])) s--;
    return text.slice(s + 1, e + 1);
  };
  // After code reading `p`, is a "<" or "/" the start of an operand?
  const operandStart = (set: string) => last < 0 || set.includes(text[last]!) || (isIdent(text[last]) && JSX_AFTER_WORD.has(wordBefore(last)));
  const openTag = (lt: number, parent: UiEl | undefined): number => {
    if (text[lt + 1] === ">") { stack.push({ k: "jsx", el: parent }); return lt + 2; }
    // A generic arrow, <T,>( or <T extends U>(, is not an element. The first two shapes are caught before
    // readTag, which would otherwise run to EOF on every unclosed "<T," and go quadratic.
    if (/^[A-Z]\w?(?:,| extends)/.test(text.slice(lt + 1, lt + 12))) return lt + 1;
    const tag = readTag(text, lt);
    if (/^[A-Z]\w?$/.test(tag.name) && text[tag.end] === "(") return lt + 1;
    const el = element(ctx, tag, lt, parent, false);
    if (!tag.selfClosing && tag.end < n) stack.push({ k: "jsx", el });
    last = tag.end - 1;
    return tag.end;
  };
  let i = 0;
  while (i < n) {
    const f = stack[stack.length - 1]!;
    const c = text[i]!;
    if (f.k === "tpl") {
      if (c === "\\") i += 2;
      else if (c === "`") { stack.pop(); last = i; i++; }
      else if (c === "$" && text[i + 1] === "{") { stack.push({ k: "js", depth: 0, el: f.el }); last = i + 1; i += 2; }
      else i++;
    } else if (f.k === "jsx") {
      let j = i;
      while (j < n && text[j] !== "<" && text[j] !== "{") j++;
      addText(text, f.el, i, j);
      if (j >= n) break;
      if (text[j] === "{") { stack.push({ k: "js", depth: 0, el: f.el }); last = j; i = j + 1; }
      else if (text[j + 1] === "/") {
        const e = text.indexOf(">", j);
        stack.pop();
        last = e < 0 ? n : e;
        i = e < 0 ? n : e + 1;
      } else if (isLetter(text[j + 1]) || text[j + 1] === ">") i = openTag(j, f.el);
      else { addText(text, f.el, j, j + 1); i = j + 1; }
    } else if (c === '"' || c === "'") { i = skipQuote(text, i); last = i - 1; }
    else if (c === "`") { stack.push({ k: "tpl", el: f.el }); i++; }
    else if (c === "/" && text[i + 1] === "/") { const e = text.indexOf("\n", i); i = e < 0 ? n : e; }
    else if (c === "/" && text[i + 1] === "*") { const e = text.indexOf("*/", i + 2); i = e < 0 ? n : e + 2; }
    else if (c === "/" && operandStart(REGEX_AFTER)) {
      let j = i + 1, cls = false;
      while (j < n && text[j] !== "\n" && (cls || text[j] !== "/")) {
        if (text[j] === "\\") j++;
        else if (text[j] === "[") cls = true;
        else if (text[j] === "]") cls = false;
        j++;
      }
      last = Math.min(j, n - 1);
      i = j + 1;
    } else if (c === "<" && (isLetter(text[i + 1]) || text[i + 1] === ">") && operandStart(JSX_AFTER)) i = openTag(i, f.el);
    else {
      if (c === "{") f.depth++;
      else if (c === "}") {
        if (f.depth) f.depth--;
        else if (stack.length > 1) stack.pop();
      }
      if (!isSpace(c)) last = i;
      i++;
    }
  }
}

const CSS_EXT = new Set(["css", "scss"]);
const MARKUP_EXT = new Set(["html", "htm", "vue", "svelte", "astro"]);
const JSX_EXT = new Set(["jsx", "tsx"]);

/** Elements and CSS declarations in a UI file, chosen by extension; any other path gives an empty doc. */
export function scanUi(text: string, path: string): UiDoc {
  const doc: UiDoc = { roots: [], all: [], decls: [] };
  const ext = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  const ctx = context(text, doc);
  if (CSS_EXT.has(ext)) scanCss(text, 0, text.length, ctx.lineAt, doc.decls);
  else if (MARKUP_EXT.has(ext)) scanMarkup(ctx);
  else if (JSX_EXT.has(ext)) scanJsx(ctx);
  return doc;
}

const cache = new WeakMap<TextInput, UiDoc>();

/** The scanned doc for an input, computed once per input object. Rules call this, never scanUi. */
export function uiDoc(input: TextInput): UiDoc {
  let doc = cache.get(input);
  if (!doc) cache.set(input, (doc = scanUi(input.text, input.path ?? "")));
  return doc;
}
