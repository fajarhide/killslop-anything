export interface UiDecl { selector: string; prop: string; value: string; line: number; offset: number; endOffset: number }

const isSpace = (c: string | undefined) => c === " " || c === "\n" || c === "\t" || c === "\r" || c === "\f";

/**
 * Declarations in text[start, end), appended to out. One forward pass: an unclosed comment,
 * string or block ends at `end`. `outer` is the selector for bare declarations (a style attribute).
 */
export function scanCss(text: string, start: number, end: number, lineAt: (o: number) => number, out: UiDecl[], outer?: string): void {
  const stack: string[] = outer === undefined ? [] : [outer];
  let seg = start, colon = -1, blank = true, parens = 0;
  const reset = (i: number) => { seg = i; colon = -1; blank = true; parens = 0; };
  const flush = (to: number) => {
    if (!stack.length || colon < 0 || blank) return;
    let a = seg, b = to;
    while (a < colon && isSpace(text[a])) a++;
    while (b > colon + 1 && isSpace(text[b - 1])) b--;
    const prop = text.slice(a, colon).trim();
    if (!/^[-\w$]+$/.test(prop)) return;
    out.push({ selector: stack[stack.length - 1]!, prop, value: text.slice(colon + 1, b).trim(), line: lineAt(a), offset: a, endOffset: b });
  };
  for (let i = start; i < end; i++) {
    const c = text[i]!;
    if (c === "/" && text[i + 1] === "*") {
      const e = text.indexOf("*/", i + 2);
      const stop = e < 0 || e + 2 > end ? end : e + 2;
      if (blank) seg = stop;
      i = stop - 1;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < end && text[j] !== c && text[j] !== "\n") j += text[j] === "\\" ? 2 : 1;
      blank = false;
      i = Math.min(j, end);
    } else if (c === "(") { parens++; blank = false; }
    else if (c === ")") { if (parens) parens--; }
    else if (c === "{") {
      stack.push(text.slice(seg, i).replace(/\s+/g, " ").trim());
      reset(i + 1);
    } else if (c === "}") {
      flush(i);
      stack.pop();
      reset(i + 1);
    } else if (c === ";" && !parens) {
      flush(i);
      reset(i + 1);
    } else if (c === ":" && colon < 0) { colon = i; blank = false; }
    else if (!isSpace(c)) blank = false;
  }
  flush(end);
}
