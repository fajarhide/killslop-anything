import { expect, test } from "bun:test";
import { loadText } from "../../src/loaders/text";
import { proseJa } from "../../src/packs/prose-ja";

const rule = proseJa.rules.find((r) => r.id === "prose.ja.ending-repeat")!;
const hits = (text: string) => rule.detect(loadText({ path: "x.md", text, kind: "text" })).map((f) => f.match);

test("ASCII ! ? and a . before a blank end sentences", () => {
  expect(hits("毎朝パンを販売しています! 野菜も販売しています? 料理教室も開催しています. 十台分を用意しています.\n")).toHaveLength(4);
});

test("the . inside 3.5 does not end a sentence", () => {
  // Split at 3.5, the second sentence would break the run of four.
  expect(hits("新しい版を配布しています。バージョン 3.5 から対応しています。古い版も保存しています。手順書も用意しています。\n")).toHaveLength(4);
});

test("blanks before the stop change neither the key nor the span", () => {
  const got = hits("新しい版を配布しています 。古い版も保存しています。手順書も用意しています  。窓口も用意しています。\n");
  expect(got).toEqual(["しています 。", "しています。", "しています  。", "しています。"]);
});

test("an ending made of masked inline code is no key", () => {
  expect(hits("初期値は `info` です。形式は `json` です。出力先は `stdout` です。区切りは `tab` です。\n")).toEqual([]);
});

test("list-item lines break a run, plain lines still count", () => {
  const steps = "- 設定画面を開いてください。\n- 言語の項目を確認してください。\n- 日本語を指定してください。\n- 保存ボタンを押してください。\n";
  expect(hits(`手順です。\n\n${steps}`)).toEqual([]);
  expect(hits("設定画面を開いてください。\n言語の項目を確認してください。\n日本語を指定してください。\n保存ボタンを押してください。\n\n終わりです。\n")).toHaveLength(4);
});
