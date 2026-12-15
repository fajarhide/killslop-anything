#!/usr/bin/env bash
# Rebuilds test/corpus/clean/zh from official Chinese texts and pinned upstream docs.
#
# Selection rule, fixed before any rule tuning:
# - Official texts: the State Council regulations and notices listed in OFFICIAL,
#   all published on gov.cn before 2022. Article 5 of the Copyright Law of the
#   People's Republic of China leaves laws, regulations and official documents of
#   state organs without copyright. The text is the <p> paragraphs inside the
#   page's UCAP-CONTENT block, split into paragraphs at <br>, line breaks and
#   runs of two or more U+3000. A page without that block stops the script.
# - Technical docs: in each repo below, at its pinned commit (committed before
#   2022-01-01, license MIT or Apache-2.0), list the tracked .md files under the
#   given directory with the given suffix, sort by path, and take the first 4 that
#   hold at least 800 Han characters.
# - Literature: the short stories and essays listed in LIT, by authors who died
#   before 1972, at a pinned zh.wikisource revision. The text is the <p>
#   paragraphs of the rendered page, without page numbers and footnote marks.
# - Every text is split at blank lines outside code fences into parts of at most
#   about 6,000 characters. A last part under 800 characters joins the part before
#   it. A part is kept when it has at least 800 characters and 400 Han characters.
#
# Needs git, curl and python3.
# Usage: scripts/fetch-zh-corpus.sh <out-dir> [work-dir]
# Files are named gov-<content id>-<part>.md, <name>-<part>.md for literature and
# <repo>__<path with / as _>-<part>.md. The script stops unless it writes EXPECTED files.
# The script prints one line per file: name, source, date, license, path.
set -euo pipefail

OUT=${1:?usage: fetch-zh-corpus.sh <out-dir> [work-dir]}
WORK=${2:-$(mktemp -d)}
PER_REPO=4
EXPECTED=51
mkdir -p "$OUT" "$WORK"

# date  url
OFFICIAL="
2015-01-30 http://www.gov.cn/zhengce/content/2015-01/30/content_9440.htm
2015-05-19 http://www.gov.cn/zhengce/content/2015-05/19/content_9784.htm
2015-07-04 http://www.gov.cn/zhengce/content/2015-07/04/content_10002.htm
2015-09-05 http://www.gov.cn/zhengce/content/2015-09/05/content_10137.htm
2017-07-20 http://www.gov.cn/zhengce/content/2017-07/20/content_5211996.htm
2019-04-15 http://www.gov.cn/zhengce/content/2019-04/15/content_5382991.htm
2019-08-08 http://www.gov.cn/zhengce/content/2019-08/08/content_5419761.htm
2019-10-23 http://www.gov.cn/zhengce/content/2019-10/23/content_5443963.htm
2020-01-07 http://www.gov.cn/zhengce/content/2020-01/07/content_5467278.htm
2021-08-17 http://www.gov.cn/zhengce/content/2021-08/17/content_5631671.htm
"

# name  revision  author (died)  first published  page
LIT="
luxun-kongyiji     2605389   LuXun(1936)     1919  孔乙己
luxun-yao          2523886   LuXun(1936)     1919  藥
luxun-guxiang      2570945   LuXun(1936)     1921  故鄉
luxun-shexi        10605419  LuXun(1936)     1922  社戲
luxun-zhufu        2523954   LuXun(1936)     1924  祝福
zhuziqing-beiying  2570094   ZhuZiqing(1948) 1925  背影
zhuziqing-hetang   2570152   ZhuZiqing(1948) 1927  荷塘月色
"

# repo  commit  dir  suffix  license
REPOS="
apache/rocketmq        9f9b1091722189eedcf07a4dfdaa4e2f061385d3  docs/cn                .md     Apache-2.0
apache/shardingsphere  2be339c55b09c626a7cfacea02c9bd982fe2b1ce  docs/document/content  .cn.md  Apache-2.0
apache/dubbo-website   aa2d0db1325d45de80a63b8f24a62491a89aee92  content/zh/docs        .md     Apache-2.0
vuejs/docs-next-zh-cn  ffb83ca1bd1a39f1e534b8984ed4ebac9a27910e  src/guide              .md     MIT
"

PY=$(cat <<'EOF'
import re, sys
from html.parser import HTMLParser

MAX, MIN, MIN_HAN = 6000, 800, 400
han = lambda s: len(re.findall(r"[㐀-鿿]", s))

# One <p> often holds several paragraphs: they are split at <br>, line breaks and
# runs of two or more U+3000 (the indent that opens each paragraph).
def paras_of(text):
    out = []
    for t in re.split(r"\n|\u3000{2,}", text):
        t = re.sub(r"[ \t\r\xa0]+", " ", t).strip(" \u3000")
        if t: out.append(t)
    return out

class Gov(HTMLParser):
    def __init__(self):
        super().__init__(); self.depth = 0; self.found = False; self.paras = []; self.cur = None
    def handle_starttag(self, tag, attrs):
        if self.depth:
            if tag == "div": self.depth += 1
            if tag == "p": self.cur = []
            if tag == "br" and self.cur is not None: self.cur.append("\n")
        elif tag == "div" and dict(attrs).get("id") == "UCAP-CONTENT":
            self.depth = 1; self.found = True
    def handle_endtag(self, tag):
        if not self.depth: return
        if tag == "p" and self.cur is not None:
            self.paras += paras_of("".join(self.cur))
            self.cur = None
        if tag == "div": self.depth -= 1
    def handle_data(self, d):
        if self.cur is not None: self.cur.append(d)

# Wikisource: the <p> paragraphs of the rendered page, without page numbers, notes
# and footnote marks, up to the license banner.
SKIP = ("pagenum", "reference", "mw-ref", "mw-editsection")
class Ws(HTMLParser):
    def __init__(self):
        super().__init__(); self.stop = False; self.skip = []; self.paras = []; self.cur = None
    def handle_starttag(self, tag, attrs):
        if self.stop or tag in ("br", "img", "wbr", "hr"):
            if tag == "br" and self.cur is not None: self.cur.append("\n")
            return
        cls = dict(attrs).get("class") or ""
        if "license" in cls: self.stop = True; return
        if self.skip or tag in ("sup", "style", "script") or any(k in cls for k in SKIP): self.skip.append(tag); return
        if tag == "p": self.cur = []
    def handle_endtag(self, tag):
        if self.stop: return
        if self.skip:
            if tag in self.skip:
                while self.skip.pop() != tag: pass
            return
        if tag == "p" and self.cur is not None:
            self.paras += paras_of("".join(self.cur))
            self.cur = None
    def handle_data(self, d):
        if self.cur is not None and not self.skip and not self.stop: self.cur.append(d)

def blocks(md):
    out, cur, fence = [], [], False
    for line in md.split("\n"):
        if re.match(r"\s*(```|~~~)", line): fence = not fence
        if not fence and not line.strip():
            if cur: out.append("\n".join(cur)); cur = []
        else:
            cur.append(line)
    if cur: out.append("\n".join(cur))
    return out

def split(paras):
    parts, cur = [], []
    for p in paras:
        if cur and len("\n\n".join(cur + [p])) > MAX:
            parts.append(cur); cur = []
        cur.append(p)
    if cur:
        if parts and len("\n\n".join(cur)) < MIN: parts[-1] += cur
        else: parts.append(cur)
    return ["\n\n".join(p) + "\n" for p in parts]

mode, src, stem = sys.argv[1], sys.argv[2], sys.argv[3]
raw = open(src, encoding="utf-8", errors="replace").read()
if mode == "check":
    sys.exit(0 if han(raw) >= MIN else 1)
if mode == "gov":
    g = Gov(); g.feed(raw); paras = g.paras
    if not g.found: sys.exit(f"{src}: no UCAP-CONTENT block")
elif mode == "ws":
    import json
    g = Ws(); g.feed(json.loads(raw)["parse"]["text"]); paras = g.paras
else:
    paras = blocks(raw)
n = 0
for part in split(paras):
    if len(part) < MIN or han(part) < MIN_HAN: continue
    n += 1
    name = f"{stem}-{n}.md"
    open(f"{sys.argv[4]}/{name}", "w", encoding="utf-8").write(part)
    print(name)
EOF
)

echo "$OFFICIAL" | while read -r date url; do
  [ -n "$date" ] || continue
  id=${url##*/content_}; id=${id%.htm}
  html="$WORK/gov-$id.html"
  [ -s "$html" ] || curl -sfL --max-time 60 "$url" -o "$html"
  python3 -c "$PY" gov "$html" "gov-$id" "$OUT" | while read -r name; do
    echo "$name $url $date public-domain(Art.5) -"
  done
done

echo "$LIT" | while read -r name rev author year page; do
  [ -n "$name" ] || continue
  json="$WORK/ws-$name-$rev.json"
  [ -s "$json" ] || curl -sfL --max-time 60 -A "corpus-fetch/1.0" -o "$json" \
    "https://zh.wikisource.org/w/api.php?action=parse&oldid=$rev&prop=text&format=json&formatversion=2"
  python3 -c "$PY" ws "$json" "$name" "$OUT" | while read -r f; do
    echo "$f https://zh.wikisource.org/w/index.php?oldid=$rev $year public-domain($author) $page"
  done
done

echo "$REPOS" | while read -r repo commit dir suffix license; do
  [ -n "$repo" ] || continue
  src="$WORK/${repo//\//_}"
  if [ ! -d "$src/.git" ]; then
    git clone --quiet --filter=blob:none --no-checkout "https://github.com/$repo" "$src"
  fi
  git -C "$src" checkout --quiet "$commit"
  date=$(git -C "$src" log -1 --format=%cI)
  [[ $date < 2022-01-01 ]] || { echo "$repo $commit is dated $date, not before 2022" >&2; exit 1; }
  n=0
  while IFS= read -r f; do
    [ "$n" -lt "$PER_REPO" ] || break
    python3 -c "$PY" check "$src/$f" - - || continue
    stem="${repo#*/}__${f//\//_}"; stem=${stem%.md}
    python3 -c "$PY" md "$src/$f" "$stem" "$OUT" | while read -r name; do
      echo "$name https://github.com/$repo/blob/$commit/$f ${date%%T*} $license $f"
    done
    n=$((n + 1))
  done < <(git -C "$src" ls-files -- "$dir" | grep -F "$suffix" | grep -E "${suffix//./\\.}\$" | LC_ALL=C sort)
done

n=$(find "$OUT" -name '*.md' ! -name SOURCES.md | wc -l | tr -d ' ')
[ "$n" -eq "$EXPECTED" ] || { echo "wrote $n files, expected $EXPECTED" >&2; exit 1; }
