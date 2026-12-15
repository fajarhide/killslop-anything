import { expect, test } from "bun:test";
import { score } from "../../src/core/score";
import { loadText } from "../../src/loaders/text";
import { fakeFinding } from "../helpers/fake";

test("score: empty is 0, short text uses 50-word floor, capped at 100", () => {
  expect(score([], loadText({ text: "" }))).toBe(0);
  expect(score([fakeFinding("warn")], loadText({ text: "one two" }))).toBe(80);
  expect(score(Array(20).fill(fakeFinding("error")), loadText({ text: "x" }))).toBe(100);
});

test("score is normalised by word count above the floor", () => {
  const words = Array(200).fill("w").join(" ");
  expect(score([fakeFinding("info"), fakeFinding("info")], loadText({ text: words }))).toBe(10);
});
