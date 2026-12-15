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

// php, sh and tf arrive with the next task; the cast keeps the Lang union complete meanwhile.
const ENTRIES: Partial<Record<Lang, LangSpec>> = {
  go: { ...C_FAMILY, quotes: { '"': true, "'": true, "`": false } },
  rust: { ...C_FAMILY, nestBlock: true, quotes: { '"': true }, rawString: true, charOrLifetime: true },
  js: JS,
  ts: JS,
};

export const LANGS = ENTRIES as Record<Lang, LangSpec>;
