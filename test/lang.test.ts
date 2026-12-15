import { expect, test } from "bun:test";
import { detectLanguage } from "../src/lang";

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
