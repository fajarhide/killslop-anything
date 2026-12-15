// Fails when an em dash or en dash appears in a tracked file outside the places that must hold them.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const ALLOWED = [/^src\/packs\/[^/]+\/fixtures\//, /^test\/corpus\//, /^showcase\/[^/]+\/[^/]+\/before\./, /^docs\/review\//];
const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { encoding: "utf8" }).split("\n").filter(Boolean);
let bad = 0;
for (const f of files) {
  if (ALLOWED.some((r) => r.test(f))) continue;
  let text: string;
  try {
    const buf = readFileSync(f);
    if (buf.subarray(0, 8192).includes(0)) continue;
    text = buf.toString("utf8");
  } catch {
    continue;
  }
  text.split("\n").forEach((line, i) => {
    if (/[\u2013\u2014]/.test(line)) {
      console.log(`${f}:${i + 1}: ${line.trim().slice(0, 100)}`);
      bad++;
    }
  });
}
if (bad) {
  console.log(`${bad} line(s) with an em or en dash`);
  process.exit(1);
}
console.log("no em or en dashes");
