#!/usr/bin/env bash
# Rebuilds test/corpus/clean/ui (human-made UI source) or test/corpus/template/ui
# (stock templates as shipped) from files pinned to a commit.
#
# Selection rule, fixed before any rule tuning:
# - For each line below, at the pinned commit, list the tracked files under the
#   given directory whose path matches the regex, keep those of 600 to 100,000
#   bytes, sort by path and take the first N.
# - Each file is downloaded verbatim from raw.githubusercontent.com at that commit.
# - Clean set: every commit is dated before 2021-06-29, the day the GitHub Copilot
#   preview opened, so no file can come from a code model.
# - Template set: any date. A source is used only when its licence allows copying
#   it as test data (MIT, and CC BY 3.0 for Bootstrap's docs); Tailwind UI and
#   Flowbite Blocks are left out.
#
# Needs git and curl.
# Usage: scripts/fetch-ui-corpus.sh clean|template <out-dir> [work-dir]
# Files are named <owner>-<repo>__<path below the directory, / as _>. The script
# prints one line per file: name, sha256, source, date, license, path. The output
# dir must be empty, and the script stops unless it writes EXPECTED files.
set -euo pipefail

SET=${1:?usage: fetch-ui-corpus.sh clean|template <out-dir> [work-dir]}
OUT=${2:?usage: fetch-ui-corpus.sh clean|template <out-dir> [work-dir]}
WORK=${3:-$(mktemp -d)}
mkdir -p "$OUT" "$WORK"
[ -z "$(ls -A "$OUT")" ] || { echo "$OUT is not empty" >&2; exit 1; }

# repo  commit  dir  path regex  N  license
CLEAN="
mdn/learning-area            05e99679e1582195b235dcda84dfaebf6f12a84d  css/styling-boxes           \.html$                     3  CC0-1.0
mdn/learning-area            05e99679e1582195b235dcda84dfaebf6f12a84d  css/styling-text            \.(html|css)$               4  CC0-1.0
mdn/learning-area            05e99679e1582195b235dcda84dfaebf6f12a84d  css/css-layout              \.(html|css)$               3  CC0-1.0
mdn/learning-area            05e99679e1582195b235dcda84dfaebf6f12a84d  html/introduction-to-html   \.(html|css)$               3  CC0-1.0
mdn/css-examples             2fa99b790b1d69be053c563959b51d0dbfe34d96  css-cookbook                \.html$                     4  CC0-1.0
mdn/css-examples             2fa99b790b1d69be053c563959b51d0dbfe34d96  learn                       \.(html|css)$               2  CC0-1.0
mdn/dom-examples             74eb0602c4be4a4ec7bd442b35e9afc75717c118  .                           \.(html|css)$               4  CC0-1.0
h5bp/html5-boilerplate       1f900046e91c2dc2a8aa41349e814fb7dd43cf02  dist                        \.(html|css)$               3  MIT
github/personal-website      ec99147d789ea3332274857d38aba8c3b5063ae5  .                           ^_(includes|layouts)/.*\.html$  5  MIT
vuejs/vue-hackernews-2.0     98399b55c6f1da4197840ba76189795b3e95be0f  src                         \.vue$                      5  MIT
vitejs/vite                  f3643d8e74db07a0c3014987e8c87d4fec31f5a9  packages/create-app         \.(jsx|vue)$                4  MIT
vitejs/vite                  f3643d8e74db07a0c3014987e8c87d4fec31f5a9  packages/playground         \.jsx$                      3  MIT
"

TEMPLATE="
twbs/bootstrap                         6e1f75f420f68e1d52733b8e407fc7c3766c9dba  site/content/docs/5.3/examples          ^(album|carousel|cover|dashboard|features|heroes|pricing|product)/index\.html$  8  MIT,CC-BY-3.0
twbs/bootstrap                         6e1f75f420f68e1d52733b8e407fc7c3766c9dba  site/content/docs/5.3/examples          ^(carousel|cover|product)/[a-z]+\.css$  3  MIT,CC-BY-3.0
StartBootstrap/startbootstrap-creative b1762d8c690a2379c078c776dc0830bdd81c6f55  .                                       ^(dist/index\.html|src/scss/sections/.*\.scss)$  3  MIT
themesberg/tailwind-landing-page       3c1d9f3e574471fe9a6c0375439137068d5bdc33  .                                       ^index\.html$  1  MIT
themesberg/flowbite-admin-dashboard    229df7ff25808ab2bbda65f03f2397a05f7b4288  content                                 ^(pages/pricing|authentication/sign-in|crud/products)\.html$  3  MIT
tailwindlabs/tailwindcss-forms         741f3c4cb823bc42aca8fa58b7672a362a0f3415  .                                       ^kitchen-sink\.html$  1  MIT
shadcn-ui/ui                           e6e247e855b0a72d056db5645541a39399ddf6da  apps/v4/registry/new-york-v4/blocks     ^(dashboard-01/components/(app-sidebar|section-cards|site-header)|login-0[1-4]/components/login-form|sidebar-07/page)\.tsx$  8  MIT
"

case "$SET" in
  clean) LIST=$CLEAN; EXPECTED=43 ;;
  template) LIST=$TEMPLATE; EXPECTED=27 ;;
  *) echo "set must be clean or template" >&2; exit 1 ;;
esac

echo "$LIST" | while read -r repo commit dir re per license; do
  [ -n "$repo" ] || continue
  src="$WORK/${repo//\//_}"
  [ -d "$src/.git" ] || git clone --quiet --filter=blob:none --no-checkout "https://github.com/$repo" "$src"
  date=$(git -C "$src" log -1 --format=%cI "$commit")
  [ "$SET" = template ] || [[ $date < 2021-06-29 ]] || { echo "$repo $commit is dated $date, not before 2021-06-29" >&2; exit 1; }
  prefix=""; [ "$dir" = . ] || prefix="$dir/"
  n=0
  # Sizes come from the blobs, which a blobless clone fetches one by one, so only matching paths are sized.
  while IFS= read -r f; do
      [ "$n" -lt "$per" ] || break
      rel=${f#"$prefix"}
      [[ $rel =~ $re ]] || continue
      size=$(git -C "$src" cat-file -s "$commit:$f")
      [ "$size" -ge 600 ] && [ "$size" -le 100000 ] || continue
      n=$((n + 1))
      name="${repo//\//-}__${rel//\//_}"
      [ ! -e "$OUT/$name" ] || { echo "duplicate name $name" >&2; exit 1; }
      curl -sfL --max-time 60 -o "$OUT/$name" "https://raw.githubusercontent.com/$repo/$commit/$f"
      sum=$(sha256sum "$OUT/$name" | cut -d' ' -f1)
      echo "$name $sum https://github.com/$repo/blob/$commit/$f ${date%%T*} $license $f"
  done < <(git -C "$src" ls-tree -r --name-only "$commit" -- "$dir" | LC_ALL=C sort)
done

n=$(find "$OUT" -type f ! -name SOURCES.md | wc -l | tr -d ' ')
[ "$n" -eq "$EXPECTED" ] || { echo "wrote $n files, expected $EXPECTED" >&2; exit 1; }
