import type { Pack } from "../core/types";
import { proseEn } from "./prose-en";
import { proseId } from "./prose-id";
import { proseZh } from "./prose-zh";
import { proseJa } from "./prose-ja";
import { code } from "./code";
import { commit, pr } from "./commit";
import { ui } from "./ui";

export const packs: Pack[] = [proseEn, proseId, proseZh, proseJa, commit, pr, code, ui];

export function getPack(id: string): Pack {
  const p = packs.find((x) => x.id === id);
  if (!p) throw new Error(`unknown pack "${id}". Known: ${packs.map((x) => x.id).join(", ")}`);
  return p;
}
