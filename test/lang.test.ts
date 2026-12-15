import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { choosePack } from "../src/core/choose";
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

test("detectLanguage: Japanese stays en", () => {
  expect(detectLanguage("これは日本語の文章です。漢字も使います。")).toBe("en");
});

test("choosePack: README files stay on their language packs", () => {
  for (const [f, id] of [["README.md", "prose-en"], ["README.id.md", "prose-id"], ["README.zh.md", "prose-zh"]] as const) {
    const input = loadText({ path: f, text: readFileSync(f, "utf8") });
    expect(choosePack(input, {}).id).toBe(id);
  }
});

test("choosePack: Chinese text picks prose-zh", () => {
  const input = loadText({ path: "note.md", text: "部署分三步。首先备份数据库，然后停止旧版本的服务，最后启动新版本并检查日志。" });
  expect(choosePack(input, {}).id).toBe("prose-zh");
});
