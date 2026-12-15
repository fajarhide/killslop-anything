import type { Finding, Input, Pack } from "./types";

function offsetOf(f: Finding): number {
  return f.location.kind === "text" ? f.location.offset : 0;
}

export function check(input: Input, packs: Pack[]): Finding[] {
  const out: Finding[] = [];
  for (const pack of packs)
    for (const rule of pack.rules) if (rule.appliesTo.includes(input.kind)) out.push(...rule.detect(input));
  return out.sort((a, b) => offsetOf(a) - offsetOf(b));
}
