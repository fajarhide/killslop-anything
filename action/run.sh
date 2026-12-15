#!/usr/bin/env bash
# The killslop GitHub Action. Reads only environment variables set by
# action.yml; untrusted values (PR body, file names) never become script text.
set -euo pipefail

if [ "${GITHUB_EVENT_NAME:-}" != "pull_request" ]; then
  echo "::notice::killslop: runs on pull_request events only, nothing to check here"
  exit 0
fi

action_path="${GITHUB_ACTION_PATH:?}"
repo="${GITHUB_REPOSITORY:?}"
pr="${PR_NUMBER:?}"
fail_on="${INPUT_FAIL_ON:-none}"
files_mode="${INPUT_FILES:-changed}"

case "$fail_on" in none | error | score) ;; *)
  echo "::error::killslop: fail-on must be none, error or score, got: $fail_on"
  exit 2
  ;;
esac
case "$files_mode" in changed | none) ;; *)
  echo "::error::killslop: files must be changed or none, got: $files_mode"
  exit 2
  ;;
esac

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

if [ -n "${KILLSLOP_CLI:-}" ]; then
  # Test-only override: the path of a stub CLI. Never set by action.yml.
  cli=("$KILLSLOP_CLI")
elif [ -f "$action_path/dist/cli.js" ]; then
  # A built checkout of this repo (dogfooding with uses: ./) runs its own CLI.
  cli=(node "$action_path/dist/cli.js")
else
  version="${INPUT_VERSION:-}"
  if [ -z "$version" ]; then
    version="$(node -p 'require(process.argv[1]).version' "$action_path/package.json")"
  fi
  # Install outside the checkout: npx would prefer a node_modules copy the PR commits.
  if ! (cd "$tmp" && npm install --prefix "$tmp/cli" --no-save --ignore-scripts --no-audit --no-fund "killslop-anything@$version") >"$tmp/npm.log" 2>&1; then
    cat "$tmp/npm.log" >&2
    echo "::error::killslop: cannot run killslop-anything@$version"
    exit 2
  fi
  cli=(node "$tmp/cli/node_modules/killslop-anything/dist/cli.js")
fi

args=(check --format github)
if [ "$fail_on" = score ]; then args+=(--max-score "${INPUT_MAX_SCORE:-30}"); fi

cd "${GITHUB_WORKSPACE:-.}"
: >"$tmp/body.md"
: >"$tmp/files.md"

rc_body=0
if [ "${INPUT_PR_BODY:-true}" = true ] && [ "${PR_AUTHOR_TYPE:-}" != Bot ] && [ -n "${PR_BODY:-}" ]; then
  printf '%s' "$PR_BODY" >"$tmp/body.txt"
  GITHUB_STEP_SUMMARY="$tmp/body.md" "${cli[@]}" "${args[@]}" --pack pr - <"$tmp/body.txt" || rc_body=$?
fi

rc_files=0
if [ "$files_mode" = changed ]; then
  gh api --paginate "repos/$repo/pulls/$pr/files" >"$tmp/api.json"
  if ! KILLSLOP_EXCLUDE="${INPUT_EXCLUDE:-}" node "$action_path/action/ranges.mjs" <"$tmp/api.json" >"$tmp/list" 2>"$tmp/skipped"; then
    cat "$tmp/skipped" >&2
    exit 2
  fi
  if [ -s "$tmp/skipped" ]; then
    cat "$tmp/skipped" >&2
    # Names go in code spans so they cannot ping users or render as Markdown; a backtick becomes '.
    # shellcheck disable=SC2016
    { printf '\nNot checked:\n\n'; sed -e "s/\`/'/g" -e 's/^skipped: \(.*\) (\([^()]*\))$/- `\1` (\2)/' "$tmp/skipped"; } >>"$tmp/files.md"
  fi
  GITHUB_STEP_SUMMARY="$tmp/files.md" "${cli[@]}" "${args[@]}" --files-from "$tmp/list" || rc_files=$?
fi

cat "$tmp/body.md" "$tmp/files.md" >"$tmp/summary.md"
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then cat "$tmp/summary.md" >>"$GITHUB_STEP_SUMMARY"; fi

post_comment() {
  local id
  { printf '<!-- killslop -->\n'; cat "$tmp/summary.md"; } >"$tmp/comment.md"
  id="$(gh api --paginate "repos/$repo/issues/$pr/comments" --jq '.[] | select(.user.login == "github-actions[bot]" and (.body | startswith("<!-- killslop -->"))) | .id' | head -n 1)" || return 1
  if [ -n "$id" ]; then
    gh api --method PATCH "repos/$repo/issues/comments/$id" -F "body=@$tmp/comment.md" >/dev/null || return 1
  else
    gh api --method POST "repos/$repo/issues/$pr/comments" -F "body=@$tmp/comment.md" >/dev/null || return 1
  fi
}

if [ "${INPUT_COMMENT:-false}" = true ] && [ -s "$tmp/summary.md" ] && ! post_comment; then
  echo "::notice::killslop: could not post a comment (read-only token on fork PRs, or a body over the GitHub size limit)"
fi

for rc in "$rc_body" "$rc_files"; do
  if [ "$rc" -gt 1 ]; then exit "$rc"; fi
done
# The CLI exits 1 for an error-level finding and for a score above --max-score alike.
if [ "$fail_on" != none ] && { [ "$rc_body" -eq 1 ] || [ "$rc_files" -eq 1 ]; }; then exit 1; fi
exit 0
