import type { Finding, Rule, TextInput } from "../../core/types";
import { customRule, type RuleMeta } from "../shared";
import { uiDoc, type UiDoc } from "./scan";

const JSX_PATH = /\.[jt]sx$/i;

/** A ui pack rule. It reads markup, and source only from .jsx and .tsx files; other source gets no findings. */
export function uiRule(meta: RuleMeta, detect: (input: TextInput, doc: UiDoc, rule: Rule) => Finding[]): Rule {
  const rule = customRule(meta, (input, r) =>
    input.kind === "markup" || (input.kind === "source" && JSX_PATH.test(input.path ?? "")) ? detect(input, uiDoc(input), r) : [],
  );
  return { ...rule, appliesTo: ["markup", "source"] };
}
