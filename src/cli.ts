#!/usr/bin/env node
import { appendFileSync, existsSync, lstatSync, readFileSync, writeFileSync } from "node:fs";
import { basename, isAbsolute, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { choosePacks } from "./core/choose";
import { applyFixes } from "./core/fix";
import { githubAnnotations, githubSummary } from "./core/github";
import { renderDiff } from "./core/render";
import { check } from "./core/run";
import { score } from "./core/score";
import type { Finding, Pack, TextInput } from "./core/types";
import { installHook, uninstallHook } from "./hook";
import { loadCommitFile, loadGitMessage } from "./loaders/git";
import { LANGS, type Lang } from "./loaders/source/langs";
import { loadText } from "./loaders/text";
import { acceptsPath, expandPaths, skipDir } from "./loaders/walk";
import { getPack, packs } from "./packs";
import { runShot } from "./shot";

const USAGE = `killslop: find and fix AI slop in prose, commit messages, PR bodies and code

  killslop check [files|dirs... | -] [--files-from <list>] [--pack <id>] [--lang <l>] [--git <ref>] [--format text|json|github] [--json] [--max-score N]
  killslop fix [files|dirs... | -] [--files-from <list>] [--pack <id>] [--lang <l>] [--write]
  killslop diff <before> <after> [--pack <id>] [--lang <l>]
  killslop rules [--pack <id>]
  killslop shot <before> <after> [--out dir] [--width 1280] [--full-page]
  killslop hook install [--block] [--force] | hook uninstall

Packs: ${packs.map((p) => p.id).join(", ")}
--lang sets the source language for stdin or an unknown extension: ${Object.keys(LANGS).join(", ")}
--format github prints workflow annotations and appends a report to $GITHUB_STEP_SUMMARY when set.
shot takes HTML files or http(s) URLs, writes before.png, after.png and compare.png, and reports low text contrast. It needs Playwright.
--files-from reads one path per line, optionally path:<ranges> (3-7,12) to judge only those lines.
Exit codes: 0 clean, 1 an error-level finding or score above --max-score, 2 bad usage or input.`;

class UsageError extends Error {}

const UTF8 = new TextDecoder("utf-8", { fatal: true });
let implicitStdin = false;

function readSource(path: string): { path?: string; text: string } {
  let buf: Buffer;
  try {
    buf = path === "-" ? readFileSync(0) : readFileSync(path);
  } catch (e) {
    throw new UsageError(`${path}: ${(e as NodeJS.ErrnoException).code ?? "cannot read"}`);
  }
  if (buf.subarray(0, 8192).includes(0)) throw new UsageError(`${path}: binary file, skipped`);
  if (path === "-" && implicitStdin && buf.length === 0) throw new UsageError("no input: pass files, - for stdin, or --git <ref>");
  let text: string;
  try {
    text = UTF8.decode(buf);
  } catch {
    throw new UsageError(`${path}: not valid UTF-8, skipped`);
  }
  return { path: path === "-" ? undefined : path, text };
}

// One entry per chosen pack, all sharing one input: .jsx and .tsx get code and ui.
function load(path: string, pack?: string, lang?: Lang): Array<{ input: TextInput; pack: Pack }> {
  const src = readSource(path);
  const isCommitFile = src.path !== undefined && basename(src.path) === "COMMIT_EDITMSG";
  let input = isCommitFile ? loadCommitFile(src.path!) : loadText({ ...src, lang });
  const chosen = choosePacks(input, { pack });
  const one = chosen[0];
  if (one.id === "code" && input.kind !== "source")
    throw new UsageError(`${path}: not a source file; the code pack reads .go .rs .php .js .ts .sh .tf`);
  if (one.id === "ui" && input.kind !== "markup" && !(input.kind === "source" && /\.[jt]sx$/i.test(path)))
    throw new UsageError(`${path}: not a UI file; the ui pack reads .css .scss .html .htm .vue .svelte .astro .jsx .tsx`);
  // A prose pack forced on a UI file reads it as text, as before the ui pack existed.
  if (input.kind === "markup" && !one.inputKinds.includes("markup")) input = loadText({ ...src, kind: "text" });
  // The commit and pr packs only read git messages.
  if ((one.id === "commit" || one.id === "pr") && input.kind !== "git-message") input = { ...input, kind: "git-message" };
  return chosen.map((p) => ({ input, pack: p }));
}

let skipped = false;
let named = new Set<string>();
// Every skipped-file note of this run, kept so an output format can list them.
const notes: string[] = [];

function note(msg: string) {
  notes.push(msg);
  process.stderr.write(`killslop: ${msg}\n`);
}

type Ranges = Array<[number, number]> | null; // null keeps every line
const RANGES = /^\d+(-\d+)?(,\d+(-\d+)?)*$/;

// Each line is `path` or `path:3-7,12`. Ranges are read only after the last colon, so a path may hold one.
// Listed files a directory walk would not take, or that are missing, get a note and never exit 2.
function readFilesFrom(list: string, pack?: Pack): { paths: string[]; ranges: Map<string, Ranges> } {
  const ranges = new Map<string, Ranges>();
  let text: string;
  try {
    text = readFileSync(list, "utf8");
  } catch (e) {
    throw new UsageError(`${list}: ${(e as NodeJS.ErrnoException).code ?? "cannot read"}`);
  }
  for (const line of text.split(/\r?\n/)) {
    if (!line) continue;
    const i = line.lastIndexOf(":");
    const spec = i > 0 ? line.slice(i + 1) : "";
    const path = RANGES.test(spec) ? line.slice(0, i) : line;
    const r: Ranges = RANGES.test(spec)
      ? spec.split(",").map((part) => {
          const [a, b = a] = part.split("-").map(Number);
          return [a, b] as [number, number];
        })
      : null;
    const prev = ranges.get(path);
    // A bare path anywhere in the list keeps the whole file.
    ranges.set(path, prev === null || r === null ? null : [...(prev ?? []), ...r]);
  }
  const paths: string[] = [];
  for (const path of ranges.keys()) {
    const st = lstatSync(resolve(path), { throwIfNoEntry: false });
    // Judge directories relative to cwd, so ./a.md and an absolute path through ~/.cache are not skipped.
    const rel = relative(process.cwd(), resolve(path));
    const outside = isAbsolute(rel) || rel === ".." || rel.startsWith(`..${sep}`);
    const why = !outside && rel.split(sep).slice(0, -1).some(skipDir) ? "in a skipped directory" : !st ? "missing" : !st.isFile() ? "not a regular file" : !acceptsPath(path, pack) ? "not a file type this pack reads" : undefined;
    if (why) note(`${path}: ${why}, skipped`);
    else paths.push(path);
  }
  return { paths, ranges };
}

function inRanges(f: Finding, r: Ranges | undefined): boolean {
  if (!r) return true;
  const inside = (line: number) => r.some(([a, b]) => line >= a && line <= b);
  if (f.contributors) return f.contributors.some((c) => inside(c.line));
  const line = "line" in f.location ? f.location.line : undefined;
  return line === undefined || inside(line);
}

// A file that cannot be read is reported and skipped, so one binary file does not hide the others.
// The run still exits 2 when the file was named; one found by a directory walk only gets the note.
function tryLoad(path: string, pack?: string, lang?: Lang): Array<{ input: TextInput; pack: Pack }> {
  try {
    return load(path, pack, lang);
  } catch (e) {
    if (!(e instanceof UsageError)) throw e;
    note(e.message);
    if (named.has(path)) skipped = true;
    return [];
  }
}

function label(input: TextInput, fallback: string): string {
  return input.path ?? fallback;
}

function main(argv: string[]): number {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      pack: { type: "string" },
      lang: { type: "string" },
      git: { type: "string" },
      json: { type: "boolean" },
      format: { type: "string" },
      "max-score": { type: "string" },
      write: { type: "boolean" },
      "files-from": { type: "string" },
      block: { type: "boolean" },
      force: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  const [cmd, ...rest] = positionals;
  if (!cmd || values.help) {
    process.stderr.write(USAGE + "\n");
    return 2;
  }
  if (values.pack) getPack(values.pack);
  if (values.lang !== undefined && !Object.hasOwn(LANGS, values.lang))
    throw new UsageError(`unknown --lang "${values.lang}". Known: ${Object.keys(LANGS).join(", ")}`);
  const lang = values.lang as Lang | undefined;
  const color = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
  const filesFrom = values["files-from"];
  const raw = rest.length ? rest : values.git || filesFrom !== undefined ? [] : process.stdin.isTTY ? null : ["-"];
  const packArg = values.pack ? getPack(values.pack) : undefined;
  let paths = raw && (cmd === "check" || cmd === "fix") ? expandPaths(raw, process.cwd(), packArg) : raw;
  let ranges = new Map<string, Ranges>();
  if (filesFrom !== undefined && (cmd === "check" || cmd === "fix")) {
    const listed = readFilesFrom(filesFrom, packArg);
    ranges = listed.ranges;
    paths = [...new Set([...paths!, ...listed.paths])];
    if (paths.length === 0 && !values.git) process.stderr.write("killslop: no files matched\n");
  }
  implicitStdin = rest.length === 0 && !values.git;
  named = new Set(raw);

  if (cmd === "rules") {
    for (const p of values.pack ? [getPack(values.pack)] : packs)
      for (const r of p.rules) process.stdout.write(`${r.id}\t${r.severity}\t${r.name}\n`);
    return 0;
  }

  if (cmd === "check") {
    if (!paths) throw new UsageError("no input: pass files, - for stdin, or --git <ref>");
    if (values.format !== undefined && !["text", "json", "github"].includes(values.format))
      throw new UsageError(`unknown --format "${values.format}". Known: text, json, github`);
    const format = values.json ? "json" : (values.format ?? "text");
    const maxScore = values["max-score"] === undefined ? undefined : Number(values["max-score"]);
    if (maxScore !== undefined && !Number.isFinite(maxScore)) throw new UsageError("--max-score needs a number");
    const loaded = paths.flatMap((p) => tryLoad(p, values.pack, lang));
    if (values.git) {
      const input = loadGitMessage(values.git, process.cwd());
      for (const pack of choosePacks(input, { pack: values.pack, git: values.git })) loaded.push({ input: { ...input, path: `git:${values.git}` }, pack });
    }
    let code = 0;
    const report = loaded.map(({ input, pack }) => {
      const all = check(input, [pack]);
      const findings = all.filter((f) => inRanges(f, ranges.get(input.path ?? "")));
      const s = score(findings, input, pack.id);
      if (findings.some((f) => f.severity === "error") || (maxScore !== undefined && s > maxScore)) code = 1;
      return { path: label(input, "<stdin>"), pack: pack.id, score: s, findings, older: all.length - findings.length };
    });
    if (format === "json") process.stdout.write(JSON.stringify(report, null, 2) + "\n");
    else if (format === "github") {
      process.stdout.write(githubAnnotations(report));
      const sum = process.env.GITHUB_STEP_SUMMARY;
      if (sum) {
        // Start on a fresh line when the file so far does not end with one.
        const prev = existsSync(sum) ? readFileSync(sum, "utf8") : "";
        appendFileSync(sum, (prev && !prev.endsWith("\n") ? "\n" : "") + githubSummary(report, notes));
      }
    } else
      for (const r of report) {
        for (const f of r.findings) {
          const loc = f.location.kind === "text" ? `${f.location.line}:${f.location.col}` : "";
          process.stdout.write(`${r.path}:${loc} ${f.severity} ${f.ruleId} ${f.message} ${JSON.stringify(f.match.trim())}\n`);
        }
        process.stdout.write(`${r.path}: score ${r.score} (${r.pack}, ${r.findings.length} findings)\n`);
      }
    return skipped ? 2 : code;
  }

  if (cmd === "fix") {
    if (!raw || (raw.length === 0 && filesFrom === undefined)) throw new UsageError("no input: pass files, directories or - for stdin");
    for (const path of paths!) {
      const entries = tryLoad(path, values.pack, lang);
      if (!entries.length) continue;
      const input = entries[0].input;
      const fixesFor = (ps: Pack[]) => applyFixes(input.text, check(input, ps).filter((f) => inRanges(f, ranges.get(input.path ?? ""))));
      if (values.write && input.path) {
        // Every pack of the file in one pass, so one write cannot undo another.
        const result = fixesFor(entries.map((e) => e.pack));
        if (result.text !== input.text) writeFileSync(input.path, result.text);
        process.stdout.write(`${input.path}: ${result.applied} fixed, ${result.skipped} skipped\n`);
      } else
        entries.forEach(({ pack }, k) => {
          const text = fixesFor([pack]).text;
          // A second pack with nothing to fix (ui never has fixes) would print an empty diff block.
          if (k > 0 && text === input.text) return;
          const after = loadText({ path: input.path, text, kind: input.kind, lang: input.source?.lang });
          process.stdout.write(renderDiff(input, after, [pack], { color }));
        });
    }
    return skipped ? 2 : 0;
  }

  if (cmd === "diff") {
    if (rest.length !== 2) throw new UsageError("diff needs two files: <before> <after>");
    const befores = load(rest[0], values.pack, lang);
    const afterSrc = readSource(rest[1]);
    const after = loadText({ ...afterSrc, kind: befores[0].input.kind, lang: befores[0].input.source?.lang });
    for (const before of befores) process.stdout.write(renderDiff(before.input, after, [before.pack], { color }));
    return 0;
  }

  if (cmd === "hook") {
    const sub = rest[0];
    if (sub === "install") {
      const r = installHook(process.cwd(), { block: Boolean(values.block), force: Boolean(values.force) });
      process.stdout.write(r === "installed" ? `commit-msg hook installed (${values.block ? "blocks" : "warns"})\n` : "a commit-msg hook already exists; rerun with --force to replace it\n");
      return r === "installed" ? 0 : 1;
    }
    if (sub === "uninstall") {
      const r = uninstallHook(process.cwd());
      process.stdout.write(r === "removed" ? "commit-msg hook removed\n" : "no killslop commit-msg hook found; left the existing file alone\n");
      return 0;
    }
    throw new UsageError("hook needs install or uninstall");
  }

  throw new UsageError(`unknown command "${cmd}"`);
}

const argv = process.argv.slice(2);
// shot is async and has its own options, so it skips the strict parser in main.
if (argv[0] === "shot") runShot(argv.slice(1)).then((code) => (process.exitCode = code));
else
  try {
    process.exitCode = main(argv);
  } catch (e) {
    process.stderr.write(`killslop: ${(e as Error).message}\n`);
    process.exitCode = 2;
  }
