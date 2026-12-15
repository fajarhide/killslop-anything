import { expect, test } from "bun:test";
import { loadText } from "../../src/loaders/text";
import { checkedComments, commentSpans, isToolComment } from "../../src/packs/code/comments";
import { code } from "../../src/packs/code";

const DIRECTIVES = [
  "//go:build linux",
  "// +build linux",
  "//nolint:errcheck",
  "# shellcheck disable=SC2086",
  "// eslint-disable-next-line no-console",
  "// prettier-ignore",
  '/// <reference types="node" />',
  "#!/usr/bin/env bash",
  "// @ts-expect-error",
];

test("tool directives are tool comments", () => {
  for (const d of DIRECTIVES) expect(isToolComment(d, false), d).toBe(true);
});

test("the license header is a tool comment, other comments are not", () => {
  expect(isToolComment("// Copyright 2019 The Go Authors", true)).toBe(true);
  expect(isToolComment("// Copyright 2019 The Go Authors", false)).toBe(false);
  expect(isToolComment("// increment i", false)).toBe(false);
});

test("only the first comment block counts as the license header", () => {
  const text = [
    "// Copyright 2019 The Go Authors. All rights reserved.",
    "// Use of this source code is governed by a BSD-style license.",
    "",
    "package x",
    "",
    "// Copyright notice printed by the banner.",
    "func f() {",
    "\ti++ // increment i",
    "}",
    "",
  ].join("\n");
  const input = loadText({ path: "x.go", text });
  expect(commentSpans(input).map((s) => s.alone)).toEqual([true, true, true, false]);
  expect(checkedComments(input).map((s) => s.text)).toEqual(["// Copyright notice printed by the banner.", "// increment i"]);
});

test("a block comment is one span, line comments are one each", () => {
  const input = loadText({ path: "a.ts", text: "/* a\n * b */ x();\n// c\n// d\n" });
  expect(commentSpans(input).map((s) => [s.text, s.alone])).toEqual([["/* a\n * b */", false], ["// c", true], ["// d", true]]);
});

test("comment rules skip tool comments", () => {
  const input = loadText({ path: "a.ts", text: "// eslint-disable-next-line \u2014 Let's keep it\nx();\n" });
  const ids = code.rules.flatMap((r) => r.detect(input).map((f) => f.ruleId));
  expect(ids).toEqual([]);
});

test("todo-macro skips files under a test directory", () => {
  const rule = code.rules.find((r) => r.id === "code.todo-macro")!;
  const text = "fn f() { todo!() }\n";
  expect(rule.detect(loadText({ path: "src/lib.rs", text })).length).toBe(1);
  expect(rule.detect(loadText({ path: "tests/it.rs", text })).length).toBe(0);
});
