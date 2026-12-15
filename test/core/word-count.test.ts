import { expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { wordCount } from "../../src/core/score";

const old = (t: string) => t.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
const walk = (d: string): string[] =>
  readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));

test("wordCount: Chinese uses dictionary words", () => {
  expect(wordCount("值得注意的是，人工智能正在改变我们的生活。")).toBe(10);
});

test("wordCount: unchanged for en and id files", () => {
  // README.md left the list in 0.3.0: it quotes Chinese examples, which Intl.Segmenter counts as words.
  const files = ["test/corpus/clean/en", "test/corpus/clean/id", "showcase/prose-en", "showcase/prose-id"].flatMap(walk);
  expect(files.length).toBeGreaterThan(5);
  for (const f of files) {
    const t = readFileSync(f, "utf8");
    expect(wordCount(t)).toBe(old(t));
  }
});

test("wordCount: falls back to characters without Intl.Segmenter", () => {
  const g = globalThis.Intl as { Segmenter?: unknown };
  const saved = g.Segmenter;
  delete g.Segmenter;
  try {
    expect(wordCount("你好世界")).toBe(4);
  } finally {
    g.Segmenter = saved;
  }
});
