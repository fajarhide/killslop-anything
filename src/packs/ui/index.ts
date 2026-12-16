import type { Pack } from "../../core/types";
import { cluster } from "./cluster";
import { elementRules } from "./rules-element";
import { structureRules } from "./rules-structure";
import recipe from "./recipe.md" with { type: "text" };

export const ui: Pack = { id: "ui", name: "Web UI", inputKinds: ["markup", "source"], rules: [...elementRules, ...structureRules, cluster], recipe };
