import { expect, test } from "bun:test";
import { choosePacks } from "../src/core/choose";
import { applyFixes } from "../src/core/fix";
import { check } from "../src/core/run";
import { detectLanguage } from "../src/lang";
import { loadText } from "../src/loaders/text";
import { proseZh } from "../src/packs/prose-zh";

const BILINGUAL = `# Project

This tool helps you delve into your logs \u2014 it is a game-changer for the modern developer landscape.

It is not just a logger, it is a platform. Let us dive in.

## 中文

这个工具帮助你分析日志，是现代开发者的得力助手。它不只是一个日志工具，而是一个完整的平台。我们开始吧。
`;

test("a balanced English and Chinese file stays on prose-en and keeps its English findings", () => {
  const input = loadText({ path: "README.md", text: BILINGUAL });
  const pack = choosePacks(input, {})[0];
  expect(pack.id).toBe("prose-en");
  const found = check(input, [pack]);
  expect(found.some((x) => x.severity === "error")).toBe(true);
  expect(found.some((x) => /delve/i.test(x.match))).toBe(true);
});

test("detectLanguage: Han share of letters just below and at 35%", () => {
  expect(detectLanguage("中".repeat(34) + " " + "a".repeat(66))).toBe("en");
  expect(detectLanguage("中".repeat(35) + " " + "a".repeat(65))).toBe("zh");
});

test("detectLanguage: kana at 1% stays zh, just above goes to en", () => {
  expect(detectLanguage("中".repeat(100) + "の".repeat(2) + " " + "a".repeat(98))).toBe("zh");
  expect(detectLanguage("中".repeat(100) + "の".repeat(3) + " " + "a".repeat(97))).toBe("en");
});

const fixZh = (text: string) => {
  const input = loadText({ path: "note.md", text, kind: "text" });
  return applyFixes(text, check(input, [proseZh])).text;
};

test("deleting a closer in a CRLF file keeps the final CR", () => {
  expect(fixZh("第一段内容。\r\n\r\n希望以上内容对您有所帮助。\r\n")).toBe("第一段内容。\r\n");
});

test("two closers in consecutive CRLF paragraphs are both deleted", () => {
  expect(fixZh("第一段内容。\r\n\r\n希望对你有帮助！\r\n\r\n希望以上内容对您有所帮助。\r\n")).toBe("第一段内容。\r\n");
});
