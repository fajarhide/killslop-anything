# Rewrite recipe: commit messages and PR bodies

Rewrite only what `killslop check` flagged. Never rewrite git history: print the improved message, or edit the PR body when asked.

- Subject: under 72 characters, imperative ("Fix", "Add"), no trailing period, says what changed and where.
- Body: why the change was needed, then anything a reviewer must know (risk, migration, what was tested). Short is better.
- Never add claims about testing, numbers or impact that are not in the original or the diff.
- Keep issue references, trailers (Co-authored-by, Signed-off-by) and code exactly as they are.

Per rule:

- `subject-length`: shorten; move detail to the body.
- `subject-period`: drop the period.
- `generic-subject`: name the change: "Fix login redirect loop", not "fix bug".
- `restates-diff`: replace "This commit adds X" with why X was needed.
- `summary-section`, `key-changes`: drop the template headings; keep a plain list if it helps.
- `emoji-bullets`: plain list items.
- `filler-adjectives`: say what it does instead of praising it.
- `hedging`: say what was verified, or say plainly it was not.
- `empty-section`: delete the section.
- `prose.en.*`: as in the English prose recipe.
