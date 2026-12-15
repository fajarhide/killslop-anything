import type { Finding, Fix } from "./types";

// Applies fixes from the end of the text backwards, so earlier offsets stay valid.
// A fix that overlaps one already applied is skipped and counted.
export function applyFixes(text: string, findings: Finding[]): { text: string; applied: number; skipped: number } {
  const fixes = findings.map((f) => f.fix).filter((f): f is Fix => f !== undefined);
  fixes.sort((a, b) => b.offset - a.offset || b.endOffset - a.endOffset);
  let out = text;
  let applied = 0;
  let skipped = 0;
  let floor = Infinity; // start of the leftmost applied fix
  for (const f of fixes) {
    if (f.endOffset > floor) {
      skipped++;
      continue;
    }
    out = out.slice(0, f.offset) + f.replacement + out.slice(f.endOffset);
    floor = f.offset;
    applied++;
  }
  return { text: out, applied, skipped };
}
