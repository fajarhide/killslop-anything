import { expect, test } from "bun:test";
import { maskText } from "../../src/core/mask";

test("mask keeps length and newlines and hides code and URLs", () => {
  const t = "Use `utilize()` here.\n```\na — b\n```\nSee https://x.dev/a—b ok";
  const m = maskText(t, "markdown");
  expect(m.length).toBe(t.length);
  expect(m.split("\n").length).toBe(t.split("\n").length);
  expect(m).not.toContain("utilize");
  expect(m).not.toContain("—");
  expect(m).toContain("ok");
});

test("plain text masks inline code and URLs only", () => {
  expect(maskText("a `b` c", "plain")).toBe("a     c");
  expect(maskText("a\n    b \u2014", "plain")).toContain("\u2014");
  expect(maskText("go https://x.dev/y now", "plain")).toBe("go " + " ".repeat("https://x.dev/y".length) + " now");
});

test("indented code and HTML comments are masked in markdown", () => {
  const t = "Text here.\n\n    code — line\n\n<!-- delve -->\nend";
  const m = maskText(t, "markdown");
  expect(m).not.toContain("—");
  expect(m).not.toContain("delve");
  expect(m).toContain("Text here.");
  expect(m).toContain("end");
});

test("list continuation lines are not treated as indented code", () => {
  const t = "- item one\n    continued — here";
  expect(maskText(t, "markdown")).toContain("—");
});
