// Blanks out spans that must not be judged as prose: inline code and URLs always,
// fenced and indented code and HTML comments in Markdown.
// Output has the same length and the same newlines, so offsets stay valid.

const URL_RE = /\bhttps?:\/\/[^\s)>\]"']+/g;
const COMMENT_RE = /<!--[\s\S]*?-->/g;
const INLINE_CODE_RE = /(`+)[^\n]*?\1/g;
// Link and image targets, and reference definitions: an autofix must never rewrite a path.
const LINK_TARGET_RE = /(?<=\]\()[^)\s]+/g;
const REF_DEF_RE = /^([ \t]{0,3}\[[^\]\n]+\]:[ \t]*)(\S+)/gm;
// Any indent: a fence nested under a list item sits deeper than the usual 0 to 3 spaces.
const FENCE_RE = /^[ \t]*(```|~~~)/;

function blank(chars: string[], from: number, to: number): void {
  for (let i = from; i < to; i++) if (chars[i] !== "\n") chars[i] = " ";
}

function blankAll(chars: string[], source: string, re: RegExp): void {
  for (const m of source.matchAll(re)) blank(chars, m.index!, m.index! + m[0].length);
}

// Code only: comments, fenced and indented code, and inline code. URLs and link targets stay.
export function maskCode(text: string, format: "plain" | "markdown"): string {
  return codeUnits(text, format).join("");
}

export function maskText(text: string, format: "plain" | "markdown"): string {
  const units = codeUnits(text, format);
  blankAll(units, units.join(""), LINK_TARGET_RE);
  // Anchored with a capture group, not a lookbehind: a lookbehind here scans back over long lines on Node.
  for (const m of units.join("").matchAll(REF_DEF_RE)) blank(units, m.index! + m[1].length, m.index! + m[0].length);
  blankAll(units, units.join(""), URL_RE);
  return units.join("");
}

function codeUnits(text: string, format: "plain" | "markdown"): string[] {
  // [...text] splits by code point; offsets below are UTF-16, so work on code units instead.
  const units = text.split("");
  if (format === "markdown") {
    blankAll(units, text, COMMENT_RE);
    let offset = 0;
    let fence: string | null = null;
    let prevBlank = true;
    let prevCode = false;
    for (const line of text.split("\n")) {
      const start = offset;
      const end = offset + line.length;
      offset = end + 1;
      const fenceMatch = line.match(FENCE_RE);
      if (fence) {
        blank(units, start, end);
        if (fenceMatch && fenceMatch[1] === fence) fence = null;
        prevBlank = false;
        continue;
      }
      if (fenceMatch) {
        fence = fenceMatch[1];
        blank(units, start, end);
        prevBlank = false;
        continue;
      }
      const isBlank = line.trim() === "";
      const indented = /^( {4}|\t)/.test(line) && !isBlank;
      if (indented && (prevBlank || prevCode)) {
        blank(units, start, end);
        prevCode = true;
      } else if (!isBlank) {
        prevCode = false;
      }
      prevBlank = isBlank;
    }
  }
  blankAll(units, units.join(""), INLINE_CODE_RE);
  return units;
}
