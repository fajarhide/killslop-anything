import type { Pack } from "../../core/types";
import recipe from "./recipe.md" with { type: "text" };

export const ui: Pack = { id: "ui", name: "Web UI", inputKinds: ["markup", "source"], rules: [], recipe };
