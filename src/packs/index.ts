import type { Pack } from "../core/types";
import { proseEn } from "./prose-en";
import { proseId } from "./prose-id";
import { proseZh } from "./prose-zh";
import { code } from "./code";
import { commit, pr } from "./commit";

export const packs: Pack[] = [proseEn, proseId, proseZh, commit, pr, code];

export function getPack(id: string): Pack {
  const p = packs.find((x) => x.id === id);
  if (!p) throw new Error(`unknown pack "${id}". Known: ${packs.map((x) => x.id).join(", ")}`);
  return p;
}
