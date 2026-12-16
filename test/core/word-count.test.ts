import { expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { wordCount } from "../../src/core/score";

// The 0.4.0 wordCount body, kept to prove files without kana count the same.
const HAN_RUN_V04 = /\p{Script=Han}+/gu;
function wordCountV04(text: string): number {
  const ctor = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  let n = 0;
  for (const run of text.match(HAN_RUN_V04) ?? []) {
    if (!ctor) n += [...run].length;
    else for (const s of new ctor("zh", { granularity: "word" }).segment(run)) if (s.isWordLike) n++;
  }
  return n + (text.replace(HAN_RUN_V04, " ").match(/[\p{L}\p{N}]+/gu)?.length ?? 0);
}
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

test("wordCount: halfwidth prolonged sound mark joins the kana run", () => {
  const g = globalThis.Intl as { Segmenter?: unknown };
  const saved = g.Segmenter;
  delete g.Segmenter;
  try {
    // Without it in the run class, "ｰｰ" is one Latin-style word instead of two characters.
    expect(wordCount("ｰｰ")).toBe(2);
  } finally {
    g.Segmenter = saved;
  }
});

test("wordCount: matches 0.4.0 on files without kana", () => {
  const dirs = ["test/corpus/clean", "showcase", ...readdirSync("src/packs").map((p) => join("src/packs", p, "fixtures"))];
  const files = [...dirs.filter((d) => { try { return statSync(d).isDirectory(); } catch { return false; } }).flatMap(walk), "README.md", "README.id.md", "README.zh.md"];
  expect(files.length).toBeGreaterThan(50);
  for (const f of files) {
    const t = readFileSync(f, "utf8");
    if (/[\p{Script=Hiragana}\p{Script=Katakana}ー]/u.test(t)) continue;
    expect(wordCount(t)).toBe(wordCountV04(t));
  }
});

test("wordCount: Japanese uses dictionary words", () => {
  const n = wordCount("私は学校に行きます。");
  expect(n).toBeGreaterThanOrEqual(4);
  expect(n).toBeLessThanOrEqual(7);
  expect(n).toBe(6); // measured on az-ind with bun; node 22 agrees
});

test("wordCount: Japanese falls back to characters without Intl.Segmenter", () => {
  const g = globalThis.Intl as { Segmenter?: unknown };
  const saved = g.Segmenter;
  delete g.Segmenter;
  try {
    expect(wordCount("こんにちは世界")).toBe(7);
  } finally {
    g.Segmenter = saved;
  }
});
