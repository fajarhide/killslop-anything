import { expect, test } from "bun:test";
import { choosePacks } from "../../src/core/choose";
import { check } from "../../src/core/run";
import { score, wordCount } from "../../src/core/score";
import type { Finding } from "../../src/core/types";
import { detectSourceLang } from "../../src/loaders/source";
import { scan } from "../../src/loaders/source/scan";
import { loadText } from "../../src/loaders/text";
import { code } from "../../src/packs/code";

const EXT: Array<[string, string]> = [
  ["a.go", "go"],
  ["a.rs", "rust"],
  ["a.php", "php"],
  ["a.js", "js"],
  ["a.mjs", "js"],
  ["a.cjs", "js"],
  ["a.jsx", "js"],
  ["a.ts", "ts"],
  ["a.mts", "ts"],
  ["a.cts", "ts"],
  ["a.tsx", "ts"],
  ["a.sh", "sh"],
  ["a.bash", "sh"],
  ["a.zsh", "sh"],
  ["main.tf", "tf"],
  ["prod.tfvars", "tf"],
];

test("detectSourceLang maps every extension in the spec", () => {
  for (const [path, lang] of EXT) expect(detectSourceLang(path, ""), path).toBe(lang as never);
});

test("detectSourceLang returns undefined for .md and .txt", () => {
  expect(detectSourceLang("README.md", "#!/bin/bash\n")).toBeUndefined();
  expect(detectSourceLang("notes.txt", "x")).toBeUndefined();
});

test("detectSourceLang reads a bash shebang on an extensionless file", () => {
  expect(detectSourceLang("bin/deploy", "#!/bin/bash\necho hi\n")).toBe("sh");
  expect(detectSourceLang("x", "#!/usr/bin/env zsh\n")).toBe("sh");
  expect(detectSourceLang(undefined, "#!/bin/sh\n")).toBe("sh");
});

test("detectSourceLang ignores #!/usr/bin/env python", () => {
  expect(detectSourceLang("bin/tool", "#!/usr/bin/env python\nprint(1)\n")).toBeUndefined();
  expect(detectSourceLang("bin/tool", "echo hi\n")).toBeUndefined();
});

test("loadText on a .go path gives kind source, lang go, masked equal to the comments view", () => {
  const text = 'x := "a" // note\n';
  const i = loadText({ path: "main.go", text });
  const v = scan(text, "go");
  expect(i.kind).toBe("source");
  expect(i.source?.lang).toBe("go");
  expect(i.masked).toBe(v.comments);
  expect(i.source?.code).toBe(v.code);
  expect(i.source?.bare).toBe(v.bare);
});

test("loadText with lang ts on stdin text gives kind source", () => {
  const i = loadText({ text: "const x = 1; // y\n", lang: "ts" });
  expect(i.kind).toBe("source");
  expect(i.source?.lang).toBe("ts");
});

test("loadText keeps git messages as git messages even with a source path", () => {
  expect(loadText({ path: "a.go", text: "Fix x", kind: "git-message" }).kind).toBe("git-message");
});

test("choosePacks picks code for source input", () => {
  expect(choosePacks(loadText({ path: "main.go", text: "package main\n" }), {})[0].id).toBe("code");
  expect(choosePacks(loadText({ path: "main.go", text: "package main\n" }), { pack: "prose-en" })[0].id).toBe("prose-en");
});

test("score of a source file divides by all words", () => {
  const text = "package main\n" + "x1 := 2\n".repeat(99);
  expect(wordCount(text)).toBe(200);
  const input = loadText({ path: "main.go", text });
  const f: Finding = {
    ruleId: "t",
    severity: "warn",
    message: "",
    location: { kind: "text", line: 1, col: 1, endLine: 1, endCol: 1, offset: 0, endOffset: 0 },
    match: "",
  };
  expect(score([f], input)).toBe(20);
});

test("empty .go file and a shebang-only .sh file give no findings and score 0", () => {
  for (const input of [loadText({ path: "a.go", text: "" }), loadText({ path: "a.sh", text: "#!/bin/sh\n" })]) {
    const found = check(input, [code]);
    expect(found).toEqual([]);
    expect(score(found, input)).toBe(0);
  }
});
