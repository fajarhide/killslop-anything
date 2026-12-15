// One table entry per language. The scanner in scan.ts reads only these flags,
// so a new language is a new entry plus any scanner feature it is first to need.

export type Lang = "go" | "rust" | "php" | "js" | "ts" | "sh" | "tf";

export interface LangSpec {
  /** Line comment markers, longest first when one is a prefix of another. */
  line: string[];
  block?: [string, string];
  /** Block comments nest (Rust). */
  nestBlock?: boolean;
  /** Quote characters that open a string closed by the same character; the value says whether `\` escapes. */
  quotes: Record<string, boolean>;
  /** Quote characters whose strings may span lines; any other unterminated string ends at the newline. */
  spanLines?: string;
  /** Line markers that look like a comment but are not (PHP `#[` attributes). */
  notLine?: string[];
  /** `#` starts a comment only at word start, and `#!` on line 1 is not one (shell). */
  shellHash?: boolean;
  /** `$'...'` strings with backslash escapes (shell). */
  dollarQuote?: boolean;
  /** `"..."` strings and heredocs keep `${...}` as code (Terraform). */
  interpolate?: boolean;
  /** Heredoc syntax: `<<EOF` (shell), `<<<EOT` (PHP), `<<EOT` (Terraform). */
  heredoc?: "sh" | "php" | "tf";
  /** Text outside `<?php` / `<?=` ... `?>` is HTML (PHP). */
  phpTags?: boolean;
  /** Backtick template literal with `${...}` interpolation (JS, TS). */
  template?: boolean;
  /** `/.../` regex literals after an operator (JS, TS). */
  regex?: boolean;
  /** Rust raw strings `r"..."`, `r#"..."#`, `br"..."`. */
  rawString?: boolean;
  /** `'` is a char literal only when it closes one character later, else a lifetime (Rust). */
  charOrLifetime?: boolean;
}

const C_FAMILY = { line: ["//"], block: ["/*", "*/"] as [string, string] };

const JS: LangSpec = { ...C_FAMILY, quotes: { '"': true, "'": true }, template: true, regex: true };

export const LANGS: Record<Lang, LangSpec> = {
  go: { ...C_FAMILY, quotes: { '"': true, "'": true, "`": false }, spanLines: "`" },
  rust: { ...C_FAMILY, nestBlock: true, quotes: { '"': true }, spanLines: '"', rawString: true, charOrLifetime: true },
  php: {
    ...C_FAMILY,
    line: ["//", "#"],
    notLine: ["#["],
    quotes: { '"': true, "'": true },
    spanLines: "\"'",
    heredoc: "php",
    phpTags: true,
  },
  js: JS,
  ts: JS,
  sh: { line: ["#"], quotes: { '"': true, "'": false }, spanLines: "\"'", shellHash: true, dollarQuote: true, heredoc: "sh" },
  tf: { ...C_FAMILY, line: ["#", "//"], quotes: { '"': true }, interpolate: true, heredoc: "tf" },
};
