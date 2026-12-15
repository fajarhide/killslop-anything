# Rewrite recipe: source code comments

Rewrite only the comments and leftovers that `killslop check` flagged. Leave the code alone unless the rule below says to change it, and then change only the flagged lines.

- A good comment says why the code is the way it is: a constraint, a bug it works around, a reason a simpler version fails. Delete a comment that only says what the next line does.
- Keep license headers, tool directives (`//go:`, `// eslint-`, `# shellcheck`, `@ts-` comments) and doc comments that describe an API.
- Run `killslop fix --write <file>` first. It deletes banners and end markers and replaces dashes in comments, and it never touches code or strings.

Per rule:

- `placeholder`: the code is missing. Write it if the task asked for it. If not, tell the user what is missing and where; never leave the placeholder in.
- `todo-macro`: implement the function, or return an error the caller can handle.
- `change-narration`: replace the story of the edit with the reason the code exists, or delete it. The history belongs in the commit message.
- `restating-comment`: delete it, or replace it with why the line is there.
- `assistant-voice`, `assistant-signoff`: rewrite as a plain statement about the code, or delete. Drop sign-offs such as "Hope this helps" entirely.
- `dash`: use a comma, a full stop or parentheses.
- `banner`, `end-marker`, `empty-label`: delete. A label is fine only when it says something the code does not.
- `step-narration`: delete the numbers. Keep a step comment only if it says why that step is needed.
- `vague-todo`: name the task ("TODO: retry on 503 once the client supports backoff"), or delete it.
- `emoji-comment`: remove the emoji.
- `debug-leftover`: delete the line. `debug-output`: delete it, or keep it when printing is the program's job.
- `swallowed-error`: handle the error, return it to the caller, or leave a comment inside the empty block that says why ignoring it is safe.
- `emoji-output`: print words, for example `done` or `failed`.
- `tf-restating-description`: say what the value is for and its constraints (allowed values, units, format).
- `ts-escape-hatch`: fix the type, or add a comment on why the checker is wrong here.
