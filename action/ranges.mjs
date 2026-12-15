// Turns the pull request files API (pages concatenated by `gh api --paginate`)
// on stdin into a `--files-from` list: `path:<ranges>` of the added lines.
import { readFileSync } from "node:fs";

// Split concatenated top-level JSON values, skipping brackets inside strings.
function pages(text) {
  const out = [];
  let depth = 0, start = -1, inStr = false, esc = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === "[" || c === "{") {
      if (depth++ === 0) start = i;
    } else if ((c === "]" || c === "}") && --depth === 0) out.push(JSON.parse(text.slice(start, i + 1)));
  }
  return out.flat();
}

function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") {
      i++;
      if (glob[i + 1] === "/") { i++; re += "(?:.*/)?"; } else re += ".*";
    } else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`);
}

function addedLines(patch) {
  const lines = [];
  let n = 0;
  for (const l of patch.split("\n")) {
    const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(l);
    if (h) n = Number(h[1]);
    else if (l.startsWith("+")) lines.push(n++);
    else if (l.startsWith(" ")) n++;
  }
  return lines;
}

function toRanges(lines) {
  const parts = [];
  for (let i = 0; i < lines.length; ) {
    let j = i;
    while (j + 1 < lines.length && lines[j + 1] === lines[j] + 1) j++;
    parts.push(i === j ? `${lines[i]}` : `${lines[i]}-${lines[j]}`);
    i = j + 1;
  }
  return parts.join(",");
}

const excludes = (process.env.KILLSLOP_EXCLUDE ?? "").split("\n").map((s) => s.trim()).filter(Boolean).map(globToRegExp);
let list = "";
for (const f of pages(readFileSync(0, "utf8"))) {
  if (f.status === "removed") continue;
  // A newline in a name would inject extra lines (any path) into the list.
  if (/[\r\n]/.test(f.filename)) {
    process.stderr.write(`skipped: ${JSON.stringify(f.filename)} (unsupported file name)\n`);
    continue;
  }
  if (excludes.some((re) => re.test(f.filename))) continue;
  if (f.patch === undefined) {
    if (f.additions !== 0) process.stderr.write(`skipped: ${f.filename} (diff too large)\n`);
    continue;
  }
  const lines = addedLines(f.patch);
  if (lines.length) list += `${f.filename}:${toRanges(lines)}\n`;
}
process.stdout.write(list);
