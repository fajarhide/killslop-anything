import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { choosePacks } from "../src/core/choose";
import { maskText } from "../src/core/mask";
import { detectLanguage } from "../src/lang";
import { loadText } from "../src/loaders/text";

test("detectLanguage: short input defaults to en", () => {
  expect(detectLanguage("ok")).toBe("en");
  expect(detectLanguage("")).toBe("en");
});

test("detectLanguage: Indonesian with an English code comment", () => {
  expect(detectLanguage("Ini adalah alat untuk tim yang ingin menulis dengan jelas. // the end")).toBe("id");
});

test("detectLanguage: English", () => {
  expect(detectLanguage("This is a tool for teams that want to write with less noise and it is free.")).toBe("en");
});

test("detectLanguage: Chinese", () => {
  expect(detectLanguage("值得注意的是，人工智能正在改变我们的生活。我们需要认真思考。")).toBe("zh");
});

test("detectLanguage: Chinese with code and an English sentence stays zh", () => {
  const t = "值得注意的是，人工智能正在改变我们的生活。我们需要认真思考这个问题，并且做出选择。\n\n`npm i -D killslop-anything` Install the tool and run it on every draft you write today.";
  expect(detectLanguage(t)).toBe("zh");
});

test("detectLanguage: Japanese", () => {
  expect(detectLanguage("近年、AIの活用が注目を集めています。私たちの生活は大きく変わりつつあります。")).toBe("ja");
});

test("detectLanguage: Japanese with a fenced block and an English sentence stays ja", () => {
  const t = "近年、AIの活用が注目を集めています。私たちの生活は大きく変わりつつあります。\n\n```sh\nnpm i -D killslop-anything\n```\n\nInstall the tool and run it on every draft you write today.";
  expect(detectLanguage(maskText(t, "markdown"))).toBe("ja");
});

test("detectLanguage: kana share decides between zh, ja and en", () => {
  expect(detectLanguage("值得注意的是，人工智能正在改变我们的生活。")).toBe("zh");
  expect(detectLanguage("我".repeat(396) + "アップル")).toBe("zh"); // 1.00% kana
  expect(detectLanguage("我".repeat(395) + "アップル" + "ア")).toBe("en"); // 1.25% kana
  expect(detectLanguage("我".repeat(380) + "ア".repeat(20))).toBe("en"); // 5% kana
});

test("choosePacks: README files stay on their language packs", () => {
  for (const [f, id] of [["README.md", "prose-en"], ["README.id.md", "prose-id"], ["README.zh.md", "prose-zh"], ["README.ja.md", "prose-ja"]] as const) {
    const input = loadText({ path: f, text: readFileSync(f, "utf8") });
    expect(choosePacks(input, {})[0].id).toBe(id);
  }
});

test("choosePacks: Chinese text picks prose-zh", () => {
  const input = loadText({ path: "note.md", text: "部署分三步。首先备份数据库，然后停止旧版本的服务，最后启动新版本并检查日志。" });
  expect(choosePacks(input, {})[0].id).toBe("prose-zh");
});

test("choosePacks: Japanese text picks prose-ja", () => {
  const input = loadText({ path: "note.md", text: "デプロイは三段階です。まずデータベースをバックアップし、次に古いサービスを止め、最後に新しい版を起動します。" });
  expect(choosePacks(input, {})[0].id).toBe("prose-ja");
});

test("detectLanguage: ja needs 15% kana and 35% Han plus kana", () => {
  expect(detectLanguage("我".repeat(85) + "ア".repeat(15))).toBe("ja");
  expect(detectLanguage("我".repeat(86) + "ア".repeat(14))).not.toBe("ja"); // 14% kana
  expect(detectLanguage("ア".repeat(15) + "我".repeat(20) + "x".repeat(65))).toBe("ja");
  expect(detectLanguage("ア".repeat(15) + "我".repeat(19) + "x".repeat(66))).not.toBe("ja"); // 34% Han plus kana
});

test("detectLanguage: halfwidth prolonged sound mark counts as kana", () => {
  expect(detectLanguage("我".repeat(85) + "ｰ".repeat(15))).toBe("ja");
});
