import { finding, patternRule } from "../../core/rule";
import type { Pack, Rule } from "../../core/types";
import { proseEn } from "../prose-en";
import { customRule } from "../shared";
import recipe from "./recipe.md" with { type: "text" };

const P = "commit";
const GIT: Rule["appliesTo"] = ["git-message"];
const GENERIC = /^(?:update|updates|fix|fix bug|fixes|changes|misc|wip|update files|minor changes|refactor)$/i;

const firstLine = (t: string) => t.split("\n")[0];

const borrowed = ["prose.en.em-dash", "prose.en.en-dash", "prose.en.banned-words"].map((id) => proseEn.rules.find((r) => r.id === id)!);

const git = <T extends Rule>(r: T): T => ({ ...r, appliesTo: GIT });

const rules: Rule[] = [
  ...borrowed,
  git(customRule({ id: `${P}.subject-length`, name: "subject over 72 characters", severity: "warn",
    why: "Long subjects get cut off in git log, GitHub and email.", howToFix: "Keep the subject under 72 characters; move detail to the body." },
    (input, rule) => {
      const s = firstLine(input.text);
      return s.length > 72 ? [finding(rule, input, 72, s.length)] : [];
    })),
  git(customRule({ id: `${P}.subject-period`, name: "subject ends with a period", severity: "info",
    why: "A subject is a title, not a sentence.", howToFix: "Drop the period." },
    (input, rule) => {
      const s = firstLine(input.text).trimEnd();
      return s.endsWith(".") && !s.endsWith("...") ? [finding(rule, input, s.length - 1, s.length)] : [];
    })),
  git(customRule({ id: `${P}.generic-subject`, name: "generic subject", severity: "warn",
    why: "A subject like 'Update' says nothing a reader of git log can use.", howToFix: "Say what changed and where: 'Fix login redirect loop'." },
    (input, rule) => {
      const s = firstLine(input.text).trim();
      return GENERIC.test(s) ? [finding(rule, input, 0, firstLine(input.text).length)] : [];
    })),
  patternRule({ id: `${P}.restates-diff`, name: "restates the diff", severity: "warn", appliesTo: GIT,
    why: "The diff already says what was added; the message should say why.", howToFix: "Replace it with the reason for the change.",
    patterns: [/\bThis (?:commit|PR|pull request|change) (?:adds|updates|modifies|introduces|implements)\b/gi] }),
  git(customRule({ id: `${P}.summary-section`, name: "summary section", severity: "warn",
    why: "A Summary heading followed by Changes repeats itself; so does 'In summary'.", howToFix: "Drop the summary and keep the reason and the changes." },
    (input, rule) => {
      const out = [];
      const sum = input.masked.match(/^#{1,3} Summary[^\S\n]*$/im);
      if (sum && /^#{1,3} (?:Key )?Changes[^\S\n]*$/im.test(input.masked)) out.push(finding(rule, input, sum.index!, sum.index! + sum[0].length));
      for (const m of input.masked.matchAll(/\bIn summary\b|\bOverall, this\b/gi)) out.push(finding(rule, input, m.index!, m.index! + m[0].length));
      return out;
    })),
  patternRule({ id: `${P}.key-changes`, name: "key changes heading", severity: "warn", appliesTo: GIT,
    why: "A template heading generated text adds by default.", howToFix: "List the changes without the label, or drop the list.",
    patterns: [/^[^\S\n]*(?:#{1,6}[^\S\n]+)?(?:\*\*)?Key (?:changes|improvements|features)(?:\*\*)?:?[^\S\n]*$/gim] }),
  patternRule({ id: `${P}.emoji-bullets`, name: "emoji bullets", severity: "warn", appliesTo: GIT,
    why: "Emoji bullets are a generated-PR look.", howToFix: "Use plain list items.",
    patterns: [/^[^\S\n]*(?:[-*+][^\S\n]+)?(?:✅|\u{1F680}|✨|\u{1F525}|\u{1F4DD}|\u{1F389})/gmu] }),
  patternRule({ id: `${P}.filler-adjectives`, name: "filler adjective", severity: "warn", appliesTo: GIT,
    why: "Adjectives that praise the change instead of describing it.", howToFix: "Say what it does, with a number if there is one.",
    patterns: [/\b(?:comprehensive|seamless(?:ly)?|enhanced)\b/gi] }),
  patternRule({ id: `${P}.hedging`, name: "hedging", severity: "info", appliesTo: GIT,
    why: "Stacked hedges hide whether the fix was verified.", howToFix: "Say what was tested, or say plainly it was not.",
    patterns: [/\b(?:should hopefully|might potentially|could possibly)\b/gi] }),
  git(customRule({ id: `${P}.empty-section`, name: "empty section", severity: "warn",
    why: "A heading with 'None' or 'N/A' under it is template filler.", howToFix: "Delete the section." },
    (input, rule) => {
      const out = [];
      const heads = [...input.masked.matchAll(/^#{1,6} [^\n]*$/gm)];
      heads.forEach((h, i) => {
        const bodyEnd = i + 1 < heads.length ? heads[i + 1].index! : input.masked.length;
        const body = input.masked.slice(h.index! + h[0].length, bodyEnd).trim();
        if (/^(?:|none\.?|n\/a\.?|-)$/i.test(body)) out.push(finding(rule, input, h.index!, h.index! + h[0].length));
      });
      return out;
    })),
];

export const commit: Pack = { id: "commit", name: "Commit messages", inputKinds: ["git-message"], rules, recipe };

// A PR body has no subject line, so the rules that read the first line as one do not apply.
const SUBJECT_RULES = new Set([`${P}.subject-length`, `${P}.subject-period`, `${P}.generic-subject`]);
export const pr: Pack = { id: "pr", name: "PR bodies", inputKinds: ["git-message"], rules: rules.filter((r) => !SUBJECT_RULES.has(r.id)), recipe };
