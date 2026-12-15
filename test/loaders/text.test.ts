import { expect, test } from "bun:test";
import { loadText } from "../../src/loaders/text";

test("loadText detects markdown by extension and by heading", () => {
  expect(loadText({ path: "a.md", text: "hi" }).format).toBe("markdown");
  expect(loadText({ text: "# Title\nbody" }).format).toBe("markdown");
  expect(loadText({ text: "just words" }).format).toBe("plain");
});

test("loadText fills masked and defaults kind to text", () => {
  const i = loadText({ path: "a.md", text: "x `y` z" });
  expect(i.kind).toBe("text");
  expect(i.masked).toBe("x     z");
  expect(loadText({ text: "m", kind: "git-message" }).kind).toBe("git-message");
});
