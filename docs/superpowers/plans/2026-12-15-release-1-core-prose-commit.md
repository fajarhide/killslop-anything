# killslop-anything release 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the core plus three packs (prose EN, prose ID, commit and PR) behind a CLI (`killslop`), a commit-msg hook and a generated agent skill.

**Architecture:** A pack is a list of deterministic rules plus an LLM recipe. The core loads input, masks what must not be judged (code, URLs), runs rules, scores findings and renders before and after. The CLI, hook and skill are thin doors over the core. Types for non-text inputs and locations exist from day one so later packs plug in without changing these.

**Tech Stack:** TypeScript, Bun (dev, test, bundling), Node 18+ at runtime for the published package, `diff` (jsdiff) as the only runtime dependency.

**Spec:** `docs/superpowers/specs/2026-12-15-killslop-anything-design.md`

## Global Constraints

- Package and repo name `killslop-anything`; `bin` name `killslop`. License MIT.
- No em dash (U+2014) or en dash (U+2013) in any file outside `packs/*/fixtures/` and `test/corpus/`. CI enforces it.
- Fixtures and corpus are synthetic. No real company, client, person or host names.
- Rule ids follow `<pack>.<lang?>.<slug>`, e.g. `prose.en.binary-contrast`, `commit.generic-subject`.
- Severities: `error`, `warn`, `info`. `check` exits 1 when any finding is `error`; `--max-score N` also exits 1 when the score is above N.
- Precision over recall: zero `error` or `warn` findings on the clean corpus.
- No LLM call anywhere in the code. Rewriting happens in the user's agent via the skill.
- No feature, doc or copy that promises to evade AI detectors.
- Every `Run:` command executes on the build host named by `$KILLSLOP_BUILD_HOST` (an ssh alias), in `/mnt/killslop-anything`. Sync the working tree first with `rsync -a --delete --filter=':- .gitignore' --exclude .git ./ "$KILLSLOP_BUILD_HOST":/mnt/killslop-anything/`. Commits and pushes happen on the local machine.
- Load the `git-identity` skill before the first commit.
- Never `npm publish` and never create the GitHub repo without the owner's explicit yes in the session.

## Review Focus

1. **Code and URLs inside Markdown.** A README with a fenced block containing `--` flags, an em dash in a code sample, or `utilize()` as a function name must produce no prose findings. Owner: Task 1 (masking test) and Task 4 (fixture `prose.en.em-dash/clean-code.md`).
2. **Mixed or unknown language.** An Indonesian README with English code comments, or a two-word commit, must pick one prose pack and never run both. Owner: Task 7 (`detectLanguage` tests on short and mixed input).
3. **Existing commit-msg hook.** A repo that already has `.git/hooks/commit-msg` (Husky, pre-commit) must not lose it. Owner: Task 8 (refuses without `--force`, test asserts file content unchanged).
4. **Overlapping autofixes.** Two autofix rules matching the same span (an em dash next to "utilize") must not corrupt text. Owner: Task 3 (test with overlapping ranges, later fix skipped).
5. **Empty, huge or binary input.** Empty stdin returns score 0 and exit 0; a 5 MB file finishes; a binary file is rejected with a message, not a crash. Owner: Task 7.

---

### Task 1: Scaffold, core types, text loader and masking

**Files:**
- Create: `package.json`, `tsconfig.json`, `.gitignore`, `LICENSE`
- Create: `src/core/types.ts`, `src/core/mask.ts`, `src/loaders/text.ts`
- Test: `test/core/mask.test.ts`, `test/loaders/text.test.ts`

**Interfaces:**
- Produces, in `src/core/types.ts`:

```ts
export type Severity = "error" | "warn" | "info";
export type InputKind = "text" | "git-message" | "source" | "page" | "diagram" | "timeline" | "dom" | "model-output";
export type Location =
  | { kind: "text"; line: number; col: number; endLine: number; endCol: number; offset: number; endOffset: number }
  | { kind: "file"; path: string; line: number; endLine?: number }
  | { kind: "selector"; path?: string; selector: string }
  | { kind: "node"; path: string; nodeId: string }
  | { kind: "time"; path: string; startMs: number; endMs: number };
export interface TextInput { kind: "text" | "git-message"; path?: string; text: string; format: "plain" | "markdown"; masked: string }
export type Input = TextInput; // later releases widen this union
export interface Fix { offset: number; endOffset: number; replacement: string }
export interface Finding { ruleId: string; severity: Severity; message: string; location: Location; match: string; fix?: Fix }
export interface Rule { id: string; name: string; severity: Severity; why: string; howToFix: string; appliesTo: InputKind[]; detect(input: Input): Finding[] }
export interface Pack { id: string; name: string; lang?: "en" | "id"; inputKinds: InputKind[]; rules: Rule[]; recipe: string }
```

- Produces: `maskText(text: string, format: "plain" | "markdown"): string` in `src/core/mask.ts`. Same length as input; fenced code, indented code, inline code, URLs and HTML comments become spaces, newlines kept.
- Produces: `loadText(source: { path?: string; text: string; kind?: "text" | "git-message" }): TextInput` in `src/loaders/text.ts`. Format is `markdown` when path ends in `.md`/`.mdx` or text contains a fenced block or a `#` heading line; else `plain`.

- [ ] **Step 1: Scaffold.** `package.json` with `"name": "killslop-anything"`, `"bin": { "killslop": "dist/cli.js" }`, `"type": "module"`, `"engines": { "node": ">=18" }`, `"license": "MIT"`, scripts `test: bun test`, `build: bun build src/cli.ts --target node --outfile dist/cli.js`. `.gitignore` covers `node_modules`, `dist`. `git init`.
- [ ] **Step 2: Write failing tests**

```ts
test("mask keeps length and newlines", () => {
  const t = "Use `utilize()` here.\n```\na \u2014 b\n```\nSee https://x.dev/a\u2014b ok";
  const m = maskText(t, "markdown");
  expect(m.length).toBe(t.length);
  expect(m.split("\n").length).toBe(t.split("\n").length);
  expect(m).not.toContain("utilize");
  expect(m).not.toContain("\u2014");
  expect(m).toContain("ok");
});
test("plain text is masked only for URLs", () => {
  expect(maskText("a `b` c", "plain")).toBe("a `b` c");
});
test("loadText detects markdown by extension and by heading", () => {
  expect(loadText({ path: "a.md", text: "hi" }).format).toBe("markdown");
  expect(loadText({ text: "# Title\nbody" }).format).toBe("markdown");
  expect(loadText({ text: "just words" }).format).toBe("plain");
});
```

- [ ] **Step 3: Run** `bun test test/core test/loaders`. Expected: FAIL, modules not found.
- [ ] **Step 4: Implement** `maskText` and `loadText`. Line scanning, no Markdown parser dependency.
- [ ] **Step 5: Run** `bun test test/core test/loaders`. Expected: PASS.
- [ ] **Step 6: Commit** `git commit -m "Add core types, text loader and code masking"`

### Task 2: Pattern rules, runner and score

**Files:**
- Create: `src/core/rule.ts`, `src/core/run.ts`, `src/core/score.ts`
- Test: `test/core/rule.test.ts`, `test/core/run.test.ts`, `test/core/score.test.ts`

**Interfaces:**
- Consumes: Task 1 types, `TextInput.masked`.
- Produces: `patternRule(def: { id; name; severity; why; howToFix; appliesTo?: InputKind[]; patterns: RegExp[]; fix?: string | ((match: string) => string) }): Rule`. Matches run on `masked`; the reported `match` is the original text at those offsets. All patterns must carry the `g` flag; the helper throws at creation if one does not. `appliesTo` defaults to `["text", "git-message"]`.
- Produces: `check(input: Input, packs: Pack[]): Finding[]`, sorted by offset, rules filtered by `appliesTo`.
- Produces: `score(findings: Finding[], input: Input): number`.

Score formula (fixed here so it is stable and testable): weights `error 10`, `warn 4`, `info 1`; `words = max(50, wordCount(input.masked))`; `score = min(100, round(sumWeights * 1000 / words))`.

- [ ] **Step 1: Write failing tests**

```ts
test("patternRule finds offsets on masked text and reports original match", () => {
  const r = patternRule({ id: "t.x", name: "x", severity: "warn", why: "", howToFix: "", patterns: [/\bdelve\b/gi] });
  const f = r.detect(loadText({ text: "We delve.\n`delve`" }));
  expect(f).toHaveLength(1);
  expect(f[0].location).toMatchObject({ kind: "text", line: 1, col: 4 });
  expect(f[0].match).toBe("delve");
});
test("patternRule rejects a regex without g", () => {
  expect(() => patternRule({ id: "t", name: "", severity: "info", why: "", howToFix: "", patterns: [/x/] })).toThrow();
});
test("score: empty is 0, short text uses 50-word floor, capped at 100", () => {
  expect(score([], loadText({ text: "" }))).toBe(0);
  expect(score([fakeFinding("warn")], loadText({ text: "one two" }))).toBe(80);
  expect(score(Array(20).fill(fakeFinding("error")), loadText({ text: "x" }))).toBe(100);
});
```

- [ ] **Step 2: Run** `bun test test/core`. Expected: FAIL.
- [ ] **Step 3: Implement** `patternRule`, `check`, `score`. Line and column are 1-based.
- [ ] **Step 4: Run** `bun test test/core`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Add pattern rules, runner and score"`

### Task 3: Autofix and before/after rendering

**Files:**
- Create: `src/core/fix.ts`, `src/core/render.ts`
- Test: `test/core/fix.test.ts`, `test/core/render.test.ts`

**Interfaces:**
- Consumes: `Finding.fix`, `check`, `score`.
- Produces: `applyFixes(text: string, findings: Finding[]): { text: string; applied: number; skipped: number }`. Applies fixes from the end of the text backwards; a fix overlapping one already applied is skipped and counted.
- Produces: `renderDiff(before: TextInput, after: TextInput, packs: Pack[], opts: { color: boolean }): string`. Unified diff via jsdiff `createTwoFilesPatch`, followed by one line `score <before> -> <after> (<n> findings fixed)`.

- [ ] **Step 1: Add dependency** `bun add diff` and `bun add -d @types/diff`.
- [ ] **Step 2: Write failing tests**

```ts
test("overlapping fixes: later one is skipped", () => {
  const fs = [mkFix(0, 5, "A"), mkFix(3, 8, "B")];
  const r = applyFixes("0123456789", fs);
  expect(r.applied).toBe(1);
  expect(r.skipped).toBe(1);
});
test("renderDiff ends with the score line", () => {
  const out = renderDiff(loadText({ text: "We delve." }), loadText({ text: "We dig." }), [testPack], { color: false });
  expect(out.trim().split("\n").at(-1)).toMatch(/^score \d+ -> \d+ \(\d+ findings fixed\)$/);
});
```

- [ ] **Step 3: Run** `bun test test/core`. Expected: FAIL.
- [ ] **Step 4: Implement** both functions. Color only when `opts.color` (the CLI passes `process.stdout.isTTY`).
- [ ] **Step 5: Run** `bun test test/core`. Expected: PASS.
- [ ] **Step 6: Commit** `git commit -m "Add autofix and before/after rendering"`

### Task 4: Fixture harness and the prose EN pack

**Files:**
- Create: `src/packs/prose-en/index.ts`, `src/packs/prose-en/recipe.md`
- Create: `src/packs/prose-en/fixtures/<rule-id>/flag*.md` and `clean*.md`
- Create: `src/packs/index.ts` (registry: `export const packs: Pack[]`, `getPack(id: string): Pack`)
- Test: `test/packs/fixtures.test.ts` (generic, iterates every pack)

**Interfaces:**
- Consumes: `patternRule`, `check`, `loadText`.
- Produces: pack `prose-en` with the rules below; `packs` registry used by CLI and skill generator.

The harness: for every pack and every rule, assert a `fixtures/<rule-id>/` folder exists with at least one `flag*` and one `clean*` file; each `flag*` yields at least one finding of that rule id; each `clean*` yields none of that rule id. A rule with `fix` also has `flag*.fixed.md`, and `applyFixes` on the flag file must equal it.

Rules (id suffix, severity, what it matches, autofix):

| id | sev | matches | fix |
| --- | --- | --- | --- |
| `em-dash` | error | U+2014 | `, ` (spaces around collapsed) |
| `en-dash` | error | U+2013 | `-` between digits, else `, ` |
| `banned-words` | warn | delve, foster, leverage, utilize, facilitate, empower, streamline, robust, cutting-edge, paradigm shift, game changer, tapestry, realm, beacon, multifaceted, meticulous, intricate, paramount, transformative, elevate, embark, supercharge, harness, ever-evolving | utilize/leverage to `use`, facilitate to `help` only |
| `binary-contrast` | warn | "not X, but Y", "isn't X. It's Y", "not just X but (also) Y" | none |
| `throat-clearing` | warn | sentence-start "Here's the thing", "Let me be clear", "I'll be honest", "The (uncomfortable )?truth is" | none |
| `faux-insight` | warn | "what most people (get wrong\|miss)", "nobody tells you", "the part (everyone\|most people) (miss\|skip)" | none |
| `empty-phrase` | warn | "it's worth noting", "it's important to note", "at the end of the day", "in today's (world\|landscape)", "in the age of", "at its core", "let's dive in" | none |
| `in-order-to` | info | "in order to" | `to` |
| `superficial-ing` | warn | `, (highlighting\|underscoring\|showcasing\|emphasizing\|reflecting) ` | none |
| `puffery` | warn | "stands as a testament", "pivotal moment", "plays a (vital\|crucial\|key) role", "underscores the importance" | none |
| `weasel` | info | "experts agree", "studies show", "many argue", "widely regarded as" | none |
| `summary-ending` | warn | last paragraph starts with "In conclusion", "Ultimately,", "Overall,", "In summary" | none |
| `colon-reveal` | info | line-start "The (best\|key\|real\|secret\|catch) \w+( \w+)?: [a-z]" | none |
| `rhetorical-setup` | warn | "What if I told you", "Think about it:", "Plot twist:" | none |
| `negative-listing` | warn | two consecutive sentences starting "Not a" or "Not an" | none |
| `sycophancy` | warn | text or line-start "Great question", "Certainly!", "Absolutely!", "I hope this helps" | none |
| `emoji-heading` | warn | Markdown heading line containing `\p{Extended_Pictographic}` | none |
| `bold-sprinkle` | info | more than 2 `**bold**` spans inside one paragraph that is not a list | none |
| `fake-strong-verb` | info | "serves as (a\|an\|the)", "stands as (a\|an\|the)" | none |
| `transition-opener` | info | sentence-start "Additionally,", "Furthermore,", "Moreover," | none |

`recipe.md`: rewrite instructions keyed by rule id (one or two lines each), plus: keep meaning and the writer's voice, never add facts, keep code and URLs byte-identical, end on the last concrete point.

- [ ] **Step 1: Write the harness test** `test/packs/fixtures.test.ts`, plus one explicit fixture `src/packs/prose-en/fixtures/prose.en.em-dash/clean-code.md` holding an em dash only inside a fenced block and inline code.
- [ ] **Step 2: Run** `bun test test/packs`. Expected: FAIL (pack missing).
- [ ] **Step 3: Write fixtures** for all 20 rules, at least one `flag` and one `clean` each. Clean files hold near misses the rule must allow, such as "robustness" for `banned-words` (word boundaries) or "not a bug, a feature request" inside a quote for `binary-contrast` if you choose to allow quotes.
- [ ] **Step 4: Implement** the pack in `src/packs/prose-en/index.ts` with `patternRule`; `summary-ending`, `negative-listing`, `emoji-heading`, `bold-sprinkle` need a custom `detect` over paragraphs.
- [ ] **Step 5: Run** `bun test test/packs`. Expected: PASS.
- [ ] **Step 6: Commit** `git commit -m "Add prose EN pack and fixture harness"`

### Task 5: Prose ID pack

**Files:**
- Create: `src/packs/prose-id/index.ts`, `src/packs/prose-id/recipe.md`, `src/packs/prose-id/fixtures/...`
- Modify: `src/packs/index.ts` (register)
- Test: covered by `test/packs/fixtures.test.ts`

**Interfaces:**
- Consumes: as Task 4. The `em-dash` and `en-dash` rules are shared: export them from `prose-en` as `dashRules(lang)` and reuse with ids `prose.id.em-dash`, `prose.id.en-dash`.

Rules (`prose.id.` prefix):

| id | sev | matches |
| --- | --- | --- |
| `em-dash`, `en-dash` | error | shared |
| `sycophancy` | warn | "Tentu saja!", "Tentu!", "Pertanyaan yang (bagus\|menarik)", "Semoga (bermanfaat\|membantu)" at text end |
| `mari-kita` | warn | "Mari kita (selami\|bahas\|jelajahi\|telusuri\|kupas)" |
| `di-era` | warn | "Di era (digital\|modern\|saat ini\|sekarang)", "di dunia yang (terus\|semakin) (berkembang\|berubah)" |
| `binary-contrast` | warn | "bukan (hanya\|sekadar) .{1,60}, (tetapi\|melainkan\|namun) (juga )?", "ini bukan soal .{1,60}(, \|\. )(melainkan\|tapi\|tetapi)" |
| `empty-phrase` | warn | "perlu dicatat bahwa", "penting untuk (dicatat\|diingat)", "perlu diingat bahwa", "tidak dapat dipungkiri", "tidak bisa dipungkiri" |
| `summary-ending` | warn | last paragraph starts "Pada akhirnya,", "Kesimpulannya,", "Secara keseluruhan,", "Singkatnya," |
| `puffery` | warn | "memainkan peran (yang )?(penting\|krusial\|vital\|kunci)", "menjadi bukti nyata", "tonggak (penting\|sejarah)" |
| `stock-words` | warn | krusial, esensial, holistik, transformatif, memberdayakan, lanskap (not followed by "alam"), "solusi inovatif", "secara signifikan", "komprehensif" |
| `superficial-analysis` | warn | "Hal ini (menunjukkan\|mencerminkan\|menegaskan) bahwa" |
| `weasel` | info | "para ahli (sepakat\|mengatakan\|menyebutkan)", "(studi\|penelitian) menunjukkan" without a name or year within the sentence |
| `transition-opener` | info | sentence-start "Selain itu,", "Lebih lanjut,", "Tidak hanya itu," |
| `filler` | info | "dalam hal ini", "terkait dengan hal tersebut", "adapun" at sentence start |
| `listicle-opener` | info | "Berikut (adalah\|ini) (beberapa\|daftar)" |
| `emoji-heading` | warn | shared logic with EN |

- [ ] **Step 1: Write fixtures** for every rule (synthetic Indonesian; clean files use natural, casual Indonesian that is close to the pattern).
- [ ] **Step 2: Run** `bun test test/packs`. Expected: FAIL (pack missing).
- [ ] **Step 3: Implement** the pack and register it.
- [ ] **Step 4: Run** `bun test test/packs`. Expected: PASS.
- [ ] **Step 5: Owner review gate.** Produce `docs/review/prose-id-rules.md`: per rule, the id, what it matches, why, and its flag and clean fixture text. Stop and ask the owner to review it in the session. Apply their changes, rerun tests. Do not continue to Task 10 showcase for ID until the owner says the rules are good.
- [ ] **Step 6: Commit** `git commit -m "Add prose ID pack"` (after the owner review).

### Task 6: Commit and PR pack

**Files:**
- Create: `src/packs/commit/index.ts`, `src/packs/commit/recipe.md`, `src/packs/commit/fixtures/...`
- Create: `src/loaders/git.ts`
- Modify: `src/packs/index.ts`
- Test: `test/loaders/git.test.ts`, plus the harness

**Interfaces:**
- Produces: `loadGitMessage(ref: string, cwd: string): TextInput` (runs `git log -1 --format=%B <ref>`, kind `git-message`, format `plain` unless the body has Markdown headings). `loadCommitFile(path: string): TextInput` strips `#` comment lines the way git does.
- Pack `commit` has `inputKinds: ["git-message"]` and includes `prose.en.em-dash`, `prose.en.en-dash`, `prose.en.banned-words` by reference.

Rules (`commit.` prefix):

| id | sev | matches |
| --- | --- | --- |
| `subject-length` | warn | first line longer than 72 chars |
| `subject-period` | info | first line ends with `.` |
| `generic-subject` | warn | first line is one of: update, updates, fix, fix bug, fixes, changes, misc, wip, update files, minor changes, refactor (case-insensitive, whole line) |
| `restates-diff` | warn | "This (commit\|PR\|pull request) (adds\|updates\|modifies\|introduces\|implements)" |
| `summary-section` | warn | heading `## Summary` followed by a heading `## Changes`, or "In summary", "Overall, this" |
| `key-changes` | warn | heading or line "Key (changes\|improvements\|features):" |
| `emoji-bullets` | warn | list items starting with ✅ 🚀 ✨ 🔥 📝 🎉 |
| `filler-adjectives` | warn | comprehensive, seamless, enhanced, robust (shared list with EN banned words where they overlap) |
| `hedging` | info | "should hopefully", "might potentially", "could possibly" |
| `empty-section` | warn | a heading whose only body is "None", "N/A", "-" or empty |

- [ ] **Step 1: Write failing tests** for `loadCommitFile` (comment lines dropped, line count otherwise kept) and `loadGitMessage` in a temp repo created in the test.
- [ ] **Step 2: Write fixtures** for every rule (`.txt` files).
- [ ] **Step 3: Run** `bun test`. Expected: FAIL.
- [ ] **Step 4: Implement** loader and pack.
- [ ] **Step 5: Run** `bun test`. Expected: PASS.
- [ ] **Step 6: Commit** `git commit -m "Add commit and PR pack"`

### Task 7: CLI `check`, `fix`, `diff`

**Files:**
- Create: `src/cli.ts`, `src/lang.ts`, `src/core/choose.ts`
- Test: `test/cli.test.ts`, `test/lang.test.ts`

**Interfaces:**
- Consumes: registry, loaders, `check`, `score`, `applyFixes`, `renderDiff`.
- Produces: `detectLanguage(text: string): "en" | "id"`. Counts stopwords (`yang dan di ini untuk dengan tidak itu dari ke` vs `the and of to is that for with not it`) on masked text; ties and texts under 5 stopwords total return `"en"`.
- Produces the commands:
  - `killslop check [paths... | -] [--pack <id>] [--git <ref>] [--json] [--max-score N]`
  - `killslop fix [paths... | -] [--pack <id>] [--write]`
  - `killslop diff <before> <after> [--pack <id>]`
  - `killslop rules [--pack <id>]` (lists ids, severity, name)
- Produces: `choosePack(input: TextInput, flags: { pack?: string; git?: string }): Pack` in `src/core/choose.ts`. `--pack` wins; `--git` or a path named `COMMIT_EDITMSG` means `commit`; else `prose-<detectLanguage>`. Exactly one pack per input.
- Text output per finding: `<path>:<line>:<col> <severity> <ruleId> <message> "<match>"`, then `score N`. `--json` prints `{ path, pack, score, findings }[]`.
- Exit: 1 on any `error` finding or score above `--max-score`, 2 on usage or input errors, else 0.

- [ ] **Step 1: Write failing tests** (spawn `bun src/cli.ts` with stdin):

```ts
test("empty stdin: score 0, exit 0", ...);           // expect stdout to contain "score 0", code 0
test("em dash on stdin exits 1", ...);              // "a \u2014 b" -> code 1, stdout contains "prose.en.em-dash"
test("--max-score triggers exit 1", ...);           // warn-only text with --max-score 0 -> code 1
test("binary file is rejected with exit 2", ...);   // file containing \u0000 -> code 2, stderr "binary"
test("5 MB file finishes under 5 s", ...);
test("fix without --write leaves the file unchanged and prints a diff", ...);
test("detectLanguage: short and mixed input", () => {
  expect(detectLanguage("ok")).toBe("en");
  expect(detectLanguage("Ini adalah alat untuk tim yang ingin menulis dengan jelas. // the end")).toBe("id");
});
```

- [ ] **Step 2: Run** `bun test test/cli.test.ts test/lang.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** with `node:util` `parseArgs` (no CLI framework). Reject binary by a NUL byte in the first 8 KB.
- [ ] **Step 4: Run** the same tests. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Add check, fix, diff and rules commands"`

### Task 8: commit-msg hook

**Files:**
- Modify: `src/cli.ts` (add `hook install [--block] [--force]` and `hook uninstall`)
- Create: `src/hook.ts`
- Test: `test/hook.test.ts`

**Interfaces:**
- Produces: `installHook(repoDir: string, opts: { block: boolean; force: boolean }): "installed" | "exists"`; `uninstallHook(repoDir: string): "removed" | "not-ours"`. The hook file carries a marker line `# killslop-anything hook`; uninstall only removes a file with the marker. Hook path comes from `git rev-parse --git-path hooks/commit-msg` so `core.hooksPath` is respected.
- Hook body runs `killslop check --pack commit "$1"`; without `--block` it ends with `exit 0`.

- [ ] **Step 1: Write failing tests** in a temp git repo: install writes an executable file; a second install without `--force` returns `"exists"` and the file is byte-identical; an existing foreign hook is never overwritten without `--force`; uninstall leaves a foreign hook in place; with `--block`, a commit with message "update" and an em dash fails, without `--block` it succeeds and prints findings.
- [ ] **Step 2: Run** `bun test test/hook.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `bun test test/hook.test.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Add commit-msg hook install and uninstall"`

### Task 9: Agent skill and AGENTS.md generator

**Files:**
- Create: `scripts/build-skill.ts`
- Create (generated, committed): `skill/killslop/SKILL.md`, `AGENTS.md`
- Test: `test/skill.test.ts`

**Interfaces:**
- Consumes: `packs` registry (`rules`, `recipe`).
- Produces: `buildSkill(packs: Pack[]): { skill: string; agents: string }`. Deterministic output (no dates).

`SKILL.md` frontmatter: `name: killslop`, description naming the trigger (rewrite AI-sounding prose, commit messages or PR bodies; before and after). Body: the loop (run `npx killslop-anything check --json <file>`, rewrite only the flagged spans using the pack recipe, keep meaning, code and URLs unchanged, run check again, show before and after with `killslop diff` and the score line), then each pack's recipe, then a rule table (id, why, how to fix). `AGENTS.md` holds the same loop and points to the rule list via `npx killslop-anything rules`.

- [ ] **Step 1: Write failing tests:** output contains every rule id of every pack; running `buildSkill` twice gives identical strings; the committed `skill/killslop/SKILL.md` and `AGENTS.md` equal fresh output (this is the staleness check CI runs); the output has no em or en dash.
- [ ] **Step 2: Run** `bun test test/skill.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** and add script `"build:skill": "bun scripts/build-skill.ts"`. Generate the files.
- [ ] **Step 4: Run** `bun test test/skill.test.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Generate the agent skill and AGENTS.md from packs"`

### Task 10: Clean corpus and showcase checks

**Files:**
- Create: `test/corpus/clean/en/*.md` (at least 10 files, 300+ words each), `test/corpus/clean/id/*.md` (at least 10), `test/corpus/clean/commit/*.txt` (at least 20)
- Create: `showcase/<pack>/<n>/before.*`, `after.*` (2 to 3 per pack)
- Test: `test/corpus.test.ts`, `test/showcase.test.ts`

**Interfaces:**
- Consumes: `choosePack` (Task 7), `check`, `score`.

Corpus text is written for this repo in a plain, edited human style (changelog entries, how-to notes, short essays, casual Indonesian blog paragraphs, conventional commit messages). It is the false positive guard, so it must read like good writing that still uses words near the patterns ("not only" in a natural sentence, "di era 90-an", "robust" inside a code span).

- [ ] **Step 1: Write tests:** every corpus file yields zero `error` and zero `warn` findings for its pack; every showcase `after` scores lower than its `before` and has zero `error` findings.
- [ ] **Step 2: Write corpus and showcase files.** Showcase `after` texts are written with the pack recipe; review meaning by hand. ID showcase waits for the owner gate in Task 5.
- [ ] **Step 3: Run** `bun test`. Expected: PASS. If a corpus file trips a rule, narrow the rule (precision first) and add the near miss to that rule's `clean` fixture.
- [ ] **Step 4: Commit** `git commit -m "Add clean corpus and showcase checks"`

### Task 11: README, CI, build and pre-publish stop

**Files:**
- Create: `README.md`, `CHANGELOG.md`, `.github/workflows/ci.yml`, `scripts/check-dashes.ts`
- Test: CI run, `node dist/cli.js` smoke test

**Interfaces:**
- Consumes: everything above.

README: one-line pitch, a before and after from the showcase at the top, install (`npx killslop-anything check README.md`), the three commands, the hook, the skill install (copy `skill/killslop` into `~/.claude/skills/`), the ten areas with release status, how it differs from kill-ai-slop and unslop-anything (ten areas, before and after, Indonesian), the no-detector-evasion stance, credits for adapted rules with their licenses, MIT.

CI (`ubuntu-latest`, `oven-sh/setup-bun`): `bun install --frozen-lockfile`, `bun test`, `bun run build`, `node dist/cli.js check README.md CHANGELOG.md` (must exit 0), `bun scripts/check-dashes.ts` (fails on U+2014 or U+2013 anywhere outside `src/packs/*/fixtures/`, `test/corpus/` and `showcase/*/before.*`).

- [ ] **Step 1: Check licenses** of every repo a rule idea came from (`gh repo view <repo> --json licenseInfo`), and record them in the README credits. Rules from a repo without a compatible license must be in our own words (they are, by Task 4 and 5), credited as inspiration only.
- [ ] **Step 2: Write README and CHANGELOG**, run `killslop check` on both and the `no-ai-slop` skill pass on the prose.
- [ ] **Step 3: Write CI and `check-dashes.ts`.**
- [ ] **Step 4: Run** on the build host: `bun install && bun test && bun run build && node dist/cli.js check README.md && bun scripts/check-dashes.ts`. Expected: all exit 0. Also `cd /tmp && npm pack /mnt/killslop-anything && npx ./killslop-anything-0.1.0.tgz check - <<< "$(printf 'a \342\200\224 b')"` prints the em dash finding and exits 1.
- [ ] **Step 5: Commit** `git commit -m "Add README, CI and node build"`
- [ ] **Step 6: Stop and ask the owner** (one line each): create public repo `fajarhide/killslop-anything` and push? Publish `killslop-anything@0.1.0` to npm? Do neither without a yes.
