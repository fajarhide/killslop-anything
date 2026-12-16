import type { Lang } from "../loaders/source/langs";

export type Severity = "error" | "warn" | "info";

// Release 1 reads only text and git messages; the rest are declared so later packs plug in.
export type InputKind = "text" | "git-message" | "source" | "markup" | "page" | "diagram" | "timeline" | "dom" | "model-output";

export type Location =
  | { kind: "text"; line: number; col: number; endLine: number; endCol: number; offset: number; endOffset: number }
  | { kind: "file"; path: string; line: number; endLine?: number }
  | { kind: "selector"; path?: string; selector: string }
  | { kind: "node"; path: string; nodeId: string }
  | { kind: "time"; path: string; startMs: number; endMs: number };

export interface TextInput {
  kind: "text" | "git-message" | "source" | "markup";
  path?: string;
  text: string;
  format: "plain" | "markdown";
  /** For source input this is the comments view. */
  masked: string;
  source?: { lang: Lang; code: string; bare: string };
}

export type Input = TextInput;

export interface Fix { offset: number; endOffset: number; replacement: string }

export interface Finding {
  ruleId: string;
  severity: Severity;
  message: string;
  location: Location;
  match: string;
  fix?: Fix;
  /** The findings a cluster finding is built from, so a line range can keep it when it touches any of them. */
  contributors?: Array<{ ruleId: string; line: number }>;
}

export interface Rule {
  id: string;
  name: string;
  severity: Severity;
  why: string;
  howToFix: string;
  appliesTo: InputKind[];
  detect(input: Input): Finding[];
}

export interface Pack {
  id: string;
  name: string;
  lang?: "en" | "id" | "zh" | "ja";
  inputKinds: InputKind[];
  rules: Rule[];
  recipe: string;
}
