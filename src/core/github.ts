import type { Finding, Severity } from "./types";

export interface ReportEntry {
  path: string;
  pack: string;
  score: number;
  findings: Finding[];
  older?: number;
}

const LEVEL: Record<Severity, string> = { error: "error", warn: "warning", info: "notice" };
const ORDER: Severity[] = ["error", "warn", "info"];
// GitHub shows only this many annotations of each level per step.
const CAP = 10;

const data = (s: string) => s.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
const prop = (s: string) => data(s).replace(/:/g, "%3A").replace(/,/g, "%2C");

// A PR body or stdin is not a file in the repo, so its annotations carry no file.
const hasFile = (r: ReportEntry) => r.path !== "<stdin>" && r.pack !== "pr" && !r.path.startsWith("git:");

function position(f: Finding): Array<[string, unknown]> {
  const l = f.location;
  if (l.kind === "text") return [["line", l.line], ["col", l.col], ["endLine", l.endLine], ["endColumn", l.endCol]];
  if (l.kind === "file") return l.endLine ? [["line", l.line], ["endLine", l.endLine]] : [["line", l.line]];
  return [];
}

export function githubAnnotations(report: ReportEntry[]): string {
  const lines: string[] = [];
  for (const sev of ORDER)
    for (const r of report)
      for (const f of r.findings.filter((x) => x.severity === sev)) {
        const props: Array<[string, unknown]> = [...(hasFile(r) ? [["file", r.path] as [string, unknown]] : []), ...position(f), ["title", f.ruleId]];
        const head = props.map(([k, v]) => `${k}=${prop(String(v))}`).join(",");
        lines.push(`::${LEVEL[sev]} ${head}::${data(`${f.message}: ${JSON.stringify(f.match.trim())}`)}`);
      }
  return lines.length ? lines.join("\n") + "\n" : "";
}

const md = (s: string) => s.replace(/[\\`*_[\]<>|]/g, "\\$&").replace(/\r?\n/g, " ").replace(/@/g, "@\u200b");

export function githubSummary(report: ReportEntry[], notes: string[]): string {
  const out = ["## killslop", "", "| path | pack | score | findings |", "| --- | --- | --- | --- |"];
  for (const r of report) out.push(`| ${md(r.path)} | ${r.pack} | ${r.score} | ${r.findings.length} |`);
  const counts = ORDER.map((sev) => report.reduce((n, r) => n + r.findings.filter((f) => f.severity === sev).length, 0));
  if (counts.some((n) => n > CAP)) out.push("", `GitHub shows ${CAP} annotations per level; the rest are only in this summary.`);
  for (const r of report) {
    if (!r.findings.length && !r.older) continue;
    out.push("", `### ${md(r.path)}`, "");
    for (const f of r.findings) {
      const l = f.location;
      const at = l.kind === "text" ? `${l.line}:${l.col}` : l.kind === "file" ? `${l.line}` : "";
      out.push(`- ${at} ${f.severity} \`${f.ruleId}\` ${md(f.message)}: ${md(JSON.stringify(f.match.trim()))}`);
    }
    if (r.older) out.push(`- ${r.older} older findings, not counted`);
  }
  if (notes.length) out.push("", "### Skipped", "", ...notes.map((n) => `- ${md(n)}`));
  return out.join("\n") + "\n";
}
