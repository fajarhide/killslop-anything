import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { check } from "../src/core/run";
import { score } from "../src/core/score";
import { loadText } from "../src/loaders/text";
import { getPack } from "../src/packs";

const ROOT = join(import.meta.dir, "../showcase");

for (const packId of readdirSync(ROOT)) {
  for (const n of readdirSync(join(ROOT, packId))) {
    test(`showcase ${packId}/${n}: after scores lower and has no errors`, () => {
      const dir = join(ROOT, packId, n);
      const files = readdirSync(dir);
      const pack = getPack(packId);
      // Source and UI files get their kind from the extension, so the code and ui packs leave it to the loader.
      const kind = packId === "code" || packId === "ui" ? undefined : packId === "commit" || packId === "pr" ? "git-message" : "text";
      const read = (prefix: string) => {
        const f = files.find((x) => x.startsWith(prefix))!;
        return loadText({ path: join(dir, f), text: readFileSync(join(dir, f), "utf8"), kind });
      };
      const before = read("before");
      const after = read("after");
      const fb = check(before, [pack]);
      const fa = check(after, [pack]);
      expect(score(fa, after, packId)).toBeLessThan(score(fb, before, packId));
      expect(fa.filter((x) => x.severity === "error")).toEqual([]);
      // A ui score comes only from ui.cluster, so the rewrite has to clear every warn.
      if (packId === "ui") expect(fa.filter((x) => x.severity === "warn")).toEqual([]);
    });
  }
}
