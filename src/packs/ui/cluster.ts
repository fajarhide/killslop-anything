import { finding } from "../../core/rule";
import type { Finding } from "../../core/types";
import { uiRule } from "./rule";
import { elementRules, zeroOffsetGlows } from "./rules-element";
import { structureRules } from "./rules-structure";

/** Distinct ui rules a file needs, one of them strong, before it is reported as generic. */
export const CLUSTER_MIN = 4;

const STRONG = new Set(["purple-gradient", "gradient-text", "glow-shadow", "cream-terracotta", "middle-dot-meta", "spaced-dash-label"].map((id) => `ui.${id}`));
const isStrong = (f: Finding) => STRONG.has(f.ruleId) && (f.ruleId !== "ui.glow-shadow" || zeroOffsetGlows.has(f));
const lineOf = (f: Finding) => ("line" in f.location ? f.location.line : 1);
const offsetOf = (f: Finding) => (f.location.kind === "text" ? f.location.offset : 0);

export const cluster = uiRule(
  {
    id: "ui.cluster", name: "many generic UI patterns in one file", severity: "warn",
    why: "One stock pattern is a choice; four or more together, with a gradient, glow or stock palette among them, make the page look like every template.",
    howToFix: "Keep the one or two patterns that serve this page and replace the rest with choices taken from the product: its colours, its content, its real numbers.",
  },
  (input, _doc, r) => {
    const found = [...elementRules, ...structureRules].flatMap((rule) => rule.detect(input)).sort((a, b) => offsetOf(a) - offsetOf(b));
    const ids = new Set(found.map((f) => f.ruleId));
    const strong = found.find(isStrong);
    if (ids.size < CLUSTER_MIN || !strong || strong.location.kind !== "text") return [];
    const first = [...ids].map((id) => found.find((f) => f.ruleId === id)!);
    const out = finding(r, input, strong.location.offset, strong.location.endOffset);
    out.message = `${ids.size} generic UI patterns in one file: ${first.map((f) => `${f.ruleId}@${lineOf(f)}`).join(", ")}`;
    out.contributors = found.map((f) => ({ ruleId: f.ruleId, line: lineOf(f) }));
    return [out];
  },
);
