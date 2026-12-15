import type { Pack, Rule } from "../../core/types";
import { codeRules } from "./code-rules";
import { commentRules } from "./comments";
import recipe from "./recipe.md" with { type: "text" };

// The scanner has no JSX text mode, so element text such as `src/*.ts` can read as a comment: report, never fix.
const JSX = /\.[jt]sx$/i;
const noFixInJsx = (r: Rule): Rule => ({
  ...r,
  detect: (input) => (input.path && JSX.test(input.path) ? r.detect(input).map((f) => ({ ...f, fix: undefined })) : r.detect(input)),
});

export const code: Pack = { id: "code", name: "Source code comments and leftovers", inputKinds: ["source"], rules: [...commentRules, ...codeRules].map(noFixInJsx), recipe };
