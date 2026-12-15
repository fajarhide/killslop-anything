# Code pack design

Date: 2026-12-15. First half of release 2 in ROADMAP.md (web UI is the second half and is out of scope here).

## Intent

killslop-anything finds and fixes AI slop. Release 1 covers prose, commit messages and PR bodies. This pack does the same for source code: the comments, leftovers and shortcuts that an AI assistant leaves behind and a careful human would not.

The owner picked the languages for reach and for the gap in the market: Go, Rust, PHP, JavaScript (Node), TypeScript, Bash/shell and Terraform. The only code slop tools with traction today target TypeScript and JavaScript (dmmulroy/anti-slop, desloppify). Nothing covers Go, PHP, Bash or Terraform, so those rules are the differentiator.

## Goals

- A `code` pack with the 19 rules below, run by the same `check`, `fix` and `diff` commands.
- Files are picked up by extension, so `npx killslop-anything check src/` style usage works with no flags.
- Autofix only where it cannot change what the program does: deleting a comment line, replacing a dash inside a comment.
- Meets the bar in ROADMAP.md: every rule has must-flag and near-miss fixtures, a clean corpus gives zero `error` and `warn`, and `showcase/code/` has before and after pairs.

## Non-goals

- Syntax trees, type information or cross-file analysis.
- General code quality (complexity, magic numbers, duplicate code, `static mut`). eslint, clippy, shellcheck and PHPStan already do that, and it is not AI slop.
- Languages beyond the seven above.
- Web UI, which is the other half of release 2.

## Anti-goals

- Findings on clean, human-written code. A pack that cries wolf gets uninstalled.
- An autofix that touches code, strings or anything a compiler sees.
- A new runtime dependency. `diff` stays the only one.
- A model call in the CLI (standing product decision).

## Approaches considered

1. **One scanner driven by a per-language table (chosen).** A single character-level scanner classifies every character as comment, string or code. The differences between languages live in a config table. About 200 to 300 lines plus the table; a new language is a table entry.
2. **A hand-written scanner per language.** Most exact on each language's quirks, but seven times the code and tests for logic that is 80% shared.
3. **Line regex only.** Fastest to write, but it misses trailing and block comments and catches `//` in URLs, `#[derive]`, `#!` and `#` inside strings. It would fail the zero false positive bar.

The owner picked 1.

## Design

### Input and scanner

- New input kind `source` (already declared in `InputKind`). A `SourceInput` carries the usual `text`, `path`, plus `lang` and three views of the text, all the same length as `text` with newlines kept, so offsets stay valid (the same trick `maskText` uses):
  - `comments`: only comment text visible, everything else blanked. This is also `masked`, so rules borrowed from the prose packs (em dash, en dash) work on comments without change.
  - `code`: comments blanked, strings kept.
  - `bare`: comments and string contents blanked, delimiters kept.
- The scanner is one state machine in `src/loaders/source/` with a table per language:

| Language | Extensions | Line comment | Block comment | Strings that need care |
| --- | --- | --- | --- | --- |
| Go | `.go` | `//` | `/* */` | `"..."`, `'x'`, raw `` `...` `` |
| Rust | `.rs` | `//` | `/* */`, nests | `"..."`, `r#"..."#`, `b"..."`, char vs lifetime `'a` |
| PHP | `.php` | `//`, `#` but not `#[` | `/* */` | `'...'`, `"..."`, heredoc `<<<EOT`, nowdoc `<<<'EOT'` |
| JavaScript | `.js .mjs .cjs .jsx` | `//` | `/* */` | `'...'`, `"..."`, template `` `...${}...` `` |
| TypeScript | `.ts .mts .cts .tsx` | `//` | `/* */` | as JavaScript |
| Bash/shell | `.sh .bash .zsh`, or a `#!` line naming sh, bash or zsh | `#` at word start, not `#!` on line 1, not `$#`, `${#x}` | none | `'...'`, `"..."`, `$'...'`, heredoc `<<EOF`, `<<-EOF`, `<<'EOF'` |
| Terraform | `.tf .tfvars` | `#`, `//` | `/* */` | `"..."` with `${}`, heredoc `<<EOT`, `<<-EOT` |

- Template literal and `${}` interpolation: the scanner tracks brace depth so code inside `${...}` is code. Deeper nesting is handled best effort; the corpus decides whether that is enough.
- Regex literals in JS/TS (`/\/\/foo/`) are a known trap for `//`. The builder decides how far to go; the minimum is that a `/` after an operator or `(`, `,`, `=` starts a regex literal.

### Pack selection and CLI

- `loadText` hands off to a source loader when the path has one of the extensions above, or when an extensionless file starts with a shell `#!`.
- `choosePack` returns `code` for every `source` input. `--pack code` on a non-source file is a usage error.
- Stdin (`-`) has no extension: a new `--lang <go|rust|php|js|ts|sh|tf>` flag sets the language; without it, a shell `#!` is detected and anything else is a usage error.
- PHP: the scanner tracks `<?php`, `<?=` and `?>`. Text outside PHP tags is HTML and is blanked in all three views.
- Directories: the CLI takes only files today. `check` and `fix` gain directory arguments (`diff` still takes two files): walk recursively, take files with a source extension (and Markdown, as now for prose), skip dot directories, `node_modules`, `vendor`, `target`, `dist`, `build` and `.terraform`. Inside a git work tree the walk uses `git ls-files -co --exclude-standard`, so `.gitignore` is honored. Generated files are skipped: `*.min.js`, `*.pb.go`, and any file whose first 5 lines contain `Code generated` and `DO NOT EDIT` or `@generated`. A file named directly on the command line is always checked, whatever its extension.
- `--pack` with a directory: only files that pack can read are taken (`--pack code` takes source files, a prose pack takes Markdown and text). Naming a single file the pack cannot read stays a usage error.

### Rules

All rule ids start with `code.`. Comment rules run on the `comments` view, code rules on `code` or `bare`.

**A. Comment rules, all seven languages**

| Id | Catches | Examples | Severity | Autofix |
| --- | --- | --- | --- | --- |
| `code.placeholder` | elided or unwritten code | `// ... rest of code`, `// existing code here`, `// your code here` | error | no |
| `code.todo-macro` | `todo!()` outside test code | `todo!()`. `unimplemented!()` is left alone, since trait stubs use it on purpose | warn | no |
| `code.change-narration` | comments that tell the story of the edit | `// Added retry to handle timeout`, `// Updated as requested`, `// Fixed the bug where`, `// Now uses` | info (was warn; demoted after the clean corpus, see below) | no |
| `code.restating-comment` | a comment that repeats the next code line | `// increment counter` over `counter++`, `# Create the S3 bucket` over `resource "aws_s3_bucket"` | warn | no: the match is a heuristic, so a wrong delete would lose information. The recipe handles it |
| `code.assistant-voice` | chat voice in comments | `// Let's`, `// Note that`, `// This function is responsible for`, `robust`, `seamlessly`, `leverage` | info (was warn; demoted after the clean corpus, see below) | no |
| `code.assistant-signoff` | chat reply phrases in comments, split out of assistant-voice | `// Hope this helps`, `// let me know if`, `// As you can see`, `// I've added` | warn | no |
| `code.dash` | em or en dash in a comment | `// retry, then fail` written with an em dash | warn | yes, same fix as the prose packs |
| `code.banner` | separator banners | `// ===== Helpers =====`, `# ----------` | info | delete line |
| `code.end-marker` | end-of-block markers | `// end if`, `# end function`, `} // end for` | info | delete the comment (and the line if it is alone) |
| `code.empty-label` | labels that say nothing | `// Main logic`, `# Helper functions`, `// Variables` | info | no |
| `code.step-narration` | numbered steps | `// Step 1: ...`, `// Step 2: ...` | info | no |
| `code.vague-todo` | TODOs with no task in them | `// TODO: improve this`, `# FIXME later`, `// TODO: refactor` | info | no |
| `code.emoji-comment` | emoji in comments | `// 🚀 fast path` | info | no |

**B. Code rules, per language**

| Id | Catches | Per language | Severity |
| --- | --- | --- | --- |
| `code.debug-leftover` | debugging left in, only the forms that are debugging and nothing else | JS/TS `debugger`, `console.debug`, and `console.*("[Tag] ...")` or `console.log("here")` style markers; Rust `dbg!`; PHP `var_dump`, `print_r`, `dd(`, `dump(`; Go `spew.Dump` | warn |
| `code.debug-output` | forms that real programs also use for output | JS/TS bare `console.log`, Go `fmt.Print*("DEBUG`, Bash `set -x` | info |
| `code.swallowed-error` | an error caught and dropped, with no comment inside the empty body (a comment explaining why counts as handled) | JS/TS/PHP `catch (e) {}` and `catch {}` with an empty body; Rust `Err(_) => {}`, `Err(_) => ()`; Go `if err != nil {}` empty, `_ = err` | info (was warn; demoted after the clean corpus, see below) |
| `code.emoji-output` | emoji in printed text | `echo "✅ Done!"`, `console.log("🚀 Starting")`, `fmt.Println("🎉 ...")`, `println!("✨")` | warn |
| `code.tf-restating-description` | a Terraform description that only repeats the name | `variable "instance_type" { description = "The instance type" }` | warn |
| `code.ts-escape-hatch` | turning the type checker off | `@ts-ignore`, `@ts-nocheck`, `as any` | info |

**Severity changes from the clean corpus.** `code.change-narration`, `code.assistant-voice` and `code.swallowed-error` fired on human code from before 2022 (mux, express, rxjs, zod and others: "Note that", "Let's", a deliberate empty `catch`, a human "Added 3 lines" note). Narrowing them further would have lost their point, so they are `info`, and the zero `error` and `warn` bar on clean code wins over the first severity in the tables. The assistant sign-off phrases had zero hits on 27,540 real files, so they became their own `warn` rule, `code.assistant-signoff`.

Lists of phrases (narration verbs, assistant voice, empty labels) are written in our own words. Ideas from desloppify are reimplemented, never copied, because its license is custom.

**Restating comment heuristic (tuned on the corpus):** split the comment and the next non-blank code line into lowercase words, splitting camelCase and snake_case; drop stop words and articles. The match is two-way: flag only when the comment has 1 to 6 remaining words and every one of them appears in the code line (allowing simple stems such as `increment` for `++` and `create` for `resource`/`new`), and every name in the code line also appears in the comment. The second direction cut hits on 2,459 real files from 181 to 4. Doc comments (`///`, `/** */`, `#` lines directly above a Terraform block's `description`) are out of scope for this rule.

### Fixes

- Comments that tools read are never deleted or flagged by the banner, end-marker, empty-label or restating rules: `//go:` and `// +build` directives, `//nolint`, `# shellcheck`, `// eslint-`, `// prettier-ignore`, `/// <reference`, `#!` lines, `// @ts-` (only `code.ts-escape-hatch` looks at those), and the license header (the first comment block of a file when it contains `license`, `copyright` or `SPDX`).
- Deletion fixes remove the whole line including its newline when the comment is alone on it; for a trailing comment they remove the comment and the whitespace before it.
- No fix ever spans a character outside the `comments` view, apart from the newline of a deleted line. A test asserts this for every fixture.

### Score

For source input the score divides by the words in `text` (comments and code), not by `masked`, so a file with few comments is not judged as if it were a one-liner. Weights, floor and cap stay as they are.

### Recipe

`src/packs/code/recipe.md` tells the agent how to handle each rule without autofix: write the missing code or flag it to the user for `code.placeholder`, rewrite narration as the reason the code exists or delete it, remove debug lines, handle or explicitly propagate swallowed errors, write a Terraform description that says what the value is for. `skill/killslop/SKILL.md` is regenerated from it; `AGENTS.md` points agents to the skill for the recipes.

### Tests and the bar

- Fixtures per rule in `src/packs/code/fixtures/<rule-id>/`, named with the language extension so the loader picks the language. The existing harness names stay: `flag-1.go` must be flagged, `clean-1.rs` must not, and `flag-1.go.fixed` holds the expected autofix. The harness is extended to load source files. Every rule has at least one must-flag and one near miss; language-specific rules have one of each per language they cover.
- Clean corpus in `test/corpus/clean/code/<lang>/`, at least 10 files per language, taken from permissively licensed projects (MIT, Apache-2.0, BSD) at commits from before 2022, so they predate AI coding assistants. Files are chosen by a fixed rule written down before the rules are tuned (for example the first 10 files by path in each chosen repo that are over 50 lines), never hand-picked to pass. A false positive is fixed in the rule, not by swapping the file. `test/corpus/clean/code/SOURCES.md` lists repo, commit, path and license for each file, and the file keeps its license header. Zero `error` and `warn` findings.
- A wider run outside the repo: the pack over full checkouts of a few large projects per language on az-ind, with the error and warn count reported in the PR. Not committed.
- `showcase/code/1` to `3`: before and after pairs, CI checks the after scores lower.

### Docs and release

- README.md and README.id.md: add Code to "What it checks", one example, a coverage row; Credits gain desloppify (ideas only, custom license) and keep the existing anti-slop entries.
- ROADMAP.md: mark the code half of release 2 done; CHANGELOG entry.
- Version 0.2.0 ships the code pack alone; web UI follows in a later minor (builder's call recorded here, owner may override).

## Left to the builder

- Exact phrase lists and regexes, tuned against fixtures and corpus.
- How far the JS regex literal and nested template handling goes, as long as the corpus passes.
- Which projects feed the corpus and the wider run.
- File layout inside `src/loaders/source/` and `src/packs/code/`.
