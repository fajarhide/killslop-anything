import type { Pack } from "../../core/types";
import { commentRules } from "./comments";
import recipe from "./recipe.md" with { type: "text" };

export const code: Pack = { id: "code", name: "Source code comments and leftovers", inputKinds: ["source"], rules: commentRules, recipe };
