import type { Finding, Severity } from "../../src/core/types";

export function fakeFinding(severity: Severity, offset = 0, endOffset = 1, replacement?: string): Finding {
  return {
    ruleId: "test.fake",
    severity,
    message: "fake",
    match: "",
    location: { kind: "text", line: 1, col: offset + 1, endLine: 1, endCol: endOffset + 1, offset, endOffset },
    fix: replacement === undefined ? undefined : { offset, endOffset, replacement },
  };
}
