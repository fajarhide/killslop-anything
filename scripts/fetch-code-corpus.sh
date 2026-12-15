#!/usr/bin/env bash
# Rebuilds test/corpus/clean/code from pinned upstream commits.
#
# Selection rule, fixed before any rule tuning: in each repo below, at its pinned
# commit (committed before 2022-01-01, license MIT, Apache-2.0 or BSD), list the
# tracked files under the given directory with the language's extension, drop
# test files, generated files and files of 50 lines or fewer, sort by path and
# take the first 5. Two repos per language give 10 files per language; shell
# has a third repo because bats-core has only 4 files that qualify.
# Terraform takes the module's own variables.tf and outputs.tf first (sorted
# paths put examples/ ahead of them, and they hold the description lines),
# then fills up to 5 by the same rule.
#
# Runs on bash 3.2 (macOS) and later.
# Usage: scripts/fetch-code-corpus.sh <out-dir> [work-dir]
# The out dir gets one folder per language; files are named <repo>__<path with / as _>.
set -euo pipefail

OUT=${1:?usage: fetch-code-corpus.sh <out-dir> [work-dir]}
WORK=${2:-$(mktemp -d)}
PER_REPO=5

# lang  repo  commit  dir  license
REPOS="
go    spf13/cobra                              178edbb247f35e466578211dcf5f4892dbbd369b  .            Apache-2.0
go    gorilla/mux                              98cb6bf42e086f6af920b965c38cacc07402d51b  .            BSD-3-Clause
rust  dtolnay/anyhow                           871be23b2c3351157445c8f657917461ab33e6d7  src          MIT OR Apache-2.0
rust  rust-lang/log                            9d4206770dd93f07cb27c3e1f41dc21c45031302  src          MIT OR Apache-2.0
php   guzzle/guzzle                            ee0a041b1760e6a53d2a39c8c34115adc2af2c79  src          MIT
php   slimphp/Slim                             44d3c9c0bfcc47e52e42b097b6062689d21b904b  Slim         MIT
js    expressjs/express                        ea537d907d61dc693587fd41aab024e9df2e14b1  lib          MIT
js    axios/axios                              53d6d37556a3443b00b3d9b4e7a934bf1d81aabe  lib          MIT
ts    colinhacks/zod                           fdd708493e4422dba6453908af55ef0d58767c03  src          MIT
ts    ReactiveX/rxjs                           2e25e2e466ff5b047a697b201645acbfee2abee0  src/internal Apache-2.0
sh    bats-core/bats-core                      99d64eb017abcd6a766dd0d354e625526da69cb3  .            MIT
sh    asdf-vm/asdf                             9ee24a3a75e28ca0757d0b99fa00ce49466777a8  lib          MIT
sh    ohmyzsh/ohmyzsh                          116fc2feaa40bf4ce11c3ac72077a0ffba109525  tools        MIT
tf    terraform-aws-modules/terraform-aws-vpc  89a916e825a64fbc4ccfcef585e2924e3d78e0a8  .            Apache-2.0
tf    terraform-aws-modules/terraform-aws-eks  e90c877a741ab3cc4215376a70f7bcc360b6a3d2  .            Apache-2.0
"

ext_re() {
  case $1 in
    go) echo '\.go$' ;; rust) echo '\.rs$' ;; php) echo '\.php$' ;; js) echo '\.(js|mjs|cjs)$' ;;
    ts) echo '\.ts$' ;; sh) echo '\.(sh|bash)$' ;; tf) echo '\.tf$' ;;
  esac
}

TEST_RE='(^|/)(tests?|__tests__|spec|testdata|fixtures?|benches)/|_test\.go$|\.(test|spec)\.[jt]s$|(^|/)test_[^/]*$|\.d\.ts$'

echo "$REPOS" | while read -r lang repo commit dir license; do
  [ -n "$lang" ] || continue
  src="$WORK/${repo//\//_}"
  if [ ! -d "$src/.git" ]; then
    git clone --quiet --filter=blob:none --no-checkout "https://github.com/$repo" "$src"
  fi
  git -C "$src" checkout --quiet "$commit"
  date=$(git -C "$src" log -1 --format=%cI)
  [[ $date < 2022-01-01 ]] || { echo "$repo $commit is dated $date, not before 2022" >&2; exit 1; }
  mkdir -p "$OUT/$lang"
  name=${repo#*/}
  root=${dir#.}; root=${root#/}; root=${root:+$root/}
  n=0
  while IFS= read -r f; do
    [ "$n" -lt "$PER_REPO" ] || break
    [ -n "$f" ] || continue
    [ "$(wc -l < "$src/$f")" -gt 50 ] || continue
    head -n 5 "$src/$f" | grep -qiE 'Code generated|@generated|DO NOT EDIT' && continue
    cp "$src/$f" "$OUT/$lang/${name}__${f//\//_}"
    echo "$lang $repo $commit $f $license"
    n=$((n + 1))
  done < <(
    all=$(git -C "$src" ls-files -- "$dir" | grep -E "$(ext_re "$lang")" | grep -Ev "$TEST_RE" | LC_ALL=C sort)
    first=""
    [ "$lang" = tf ] && first=$(printf '%s\n' "$all" | grep -xF -e "${root}variables.tf" -e "${root}outputs.tf" || true)
    printf '%s\n' "$first"
    printf '%s\n' "$all" | grep -vxF -e "${root}variables.tf" -e "${root}outputs.tf" || true
  )
done
