import { textLocation } from "./location";
import type { Finding, Input, InputKind, Rule, Severity } from "./types";

export interface PatternRuleDef {
  id: string;
  name: string;
  severity: Severity;
  why: string;
  howToFix: string;
  appliesTo?: InputKind[];
  patterns: RegExp[];
  fix?: string | ((match: string) => string);
}

export function finding(rule: Pick<Rule, "id" | "name" | "severity">, input: Input, offset: number, endOffset: number, replacement?: string): Finding {
  return {
    ruleId: rule.id,
    severity: rule.severity,
    message: rule.name,
    match: input.text.slice(offset, endOffset),
    location: textLocation(input.text, offset, endOffset),
    fix: replacement === undefined ? undefined : { offset, endOffset, replacement },
  };
}

export function patternRule(def: PatternRuleDef): Rule {
  for (const p of def.patterns) if (!p.global) throw new Error(`rule ${def.id}: pattern ${p} needs the g flag`);
  const rule: Rule = {
    id: def.id,
    name: def.name,
    severity: def.severity,
    why: def.why,
    howToFix: def.howToFix,
    appliesTo: def.appliesTo ?? ["text", "git-message"],
    detect(input) {
      const out: Finding[] = [];
      for (const p of def.patterns) {
        for (const m of input.masked.matchAll(p)) {
          if (m[0].length === 0) continue;
          const start = m.index!;
          const end = start + m[0].length;
          const original = input.text.slice(start, end);
          const replacement = def.fix === undefined ? undefined : typeof def.fix === "string" ? def.fix : def.fix(original);
          out.push(finding(rule, input, start, end, replacement));
        }
      }
      return out;
    },
  };
  return rule;
}
