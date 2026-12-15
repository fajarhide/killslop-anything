import { expect, test } from "bun:test";
import { applyFixes } from "../../src/core/fix";
import { fakeFinding } from "../helpers/fake";

const mkFix = (o: number, e: number, r: string) => fakeFinding("warn", o, e, r);

test("overlapping fixes: later one is skipped", () => {
  const r = applyFixes("0123456789", [mkFix(0, 5, "A"), mkFix(3, 8, "B")]);
  expect(r.applied).toBe(1);
  expect(r.skipped).toBe(1);
  expect(r.text).toBe("012B89");
});

test("separate fixes all apply and findings without fix are ignored", () => {
  const r = applyFixes("aa bb cc", [mkFix(0, 2, "x"), fakeFinding("warn", 3, 5), mkFix(6, 8, "yy")]);
  expect(r).toEqual({ text: "x bb yy", applied: 2, skipped: 0 });
});
