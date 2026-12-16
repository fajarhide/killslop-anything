#!/usr/bin/env bash
# Rebuilds test/corpus/clean/ja from pinned Japanese docs, Wikipedia revisions,
# Aozora Bunko essays and e-Gov laws.
#
# Selection rule, fixed before any rule tuning:
# - Modern prose, written 1990 to 2021:
#   - Translated docs: in each repo below, at its pinned commit (committed before
#     2022-01-01), list the tracked files under the given directory with the given
#     suffix, sort by path, and take the first PER_REPO that pass the Japanese check
#     below. Markdown is copied verbatim. MDN HTML gives the text of its <p>
#     elements; a KumaScript macro with a quoted first argument becomes that
#     argument and any other macro is dropped. Python .po files give one paragraph
#     per non-empty msgstr, without the header entry.
#   - Japanese Wikipedia: the articles in WIKI at the last revision before
#     2022-01-01. The text is the <p> paragraphs of the rendered page, without
#     footnote marks and edit links. Only the first part of each article is kept.
# - Older text, at most 8 files together, only the first part of each:
#   - Aozora Bunko: the essays in AOZORA by Terada Torahiko (died 1935), first
#     published 1920 to 1924, in the modern-kana edition. The text is the lines of
#     the main_text block, without ruby readings and editor notes.
#   - e-Gov: the laws in EGOV at the revision in force on 2021-12-31. The text is
#     the preamble and the main provision, one paragraph per article paragraph or
#     item; supplementary provisions are left out.
# - Every text is split at blank lines outside code fences into parts of at most
#   about 6,000 characters. A last part under 800 characters joins the part before
#   it. A part is kept when it has at least 800 characters and 400 kana, kana are
#   at least 15% of its letters and Han plus kana at least 35%, the bar at which
#   the language check picks Japanese.
#
# Needs git, curl and python3.
# Usage: scripts/fetch-ja-corpus.sh <out-dir> [work-dir]
# Files are named wiki-<title>-1.md, aozora-<name>-1.md, egov-<name>-1.md and
# <repo>__<path with / as _>-<part>.md. The script stops unless it writes EXPECTED files.
# The script prints one line per file: name, sha256, source, date, license, path.
# The output dir must be empty, so the EXPECTED count only sees files this run wrote.
set -euo pipefail

OUT=${1:?usage: fetch-ja-corpus.sh <out-dir> [work-dir]}
WORK=${2:-$(mktemp -d)}
EXPECTED=35
mkdir -p "$OUT" "$WORK"
[ -z "$(ls -A "$OUT")" ] || { echo "$OUT is not empty" >&2; exit 1; }

# name  revision  revision date  page
WIKI="
sushi     87100312  2021-12-19  寿司
haiku     87089562  2021-12-19  俳句
shogi     87119013  2021-12-21  将棋
fujisan   87174750  2021-12-24  富士山
ryokucha  87278909  2021-12-31  緑茶
jitensha  87286703  2021-12-31  自転車
toshokan  86376801  2021-11-05  図書館
onsen     86279362  2021-10-30  温泉
"

# name  first published  url  title
AOZORA="
terada-jigazo   1920  https://www.aozora.gr.jp/cards/000042/files/2438_10299.html  自画像
terada-annaisha 1922  https://www.aozora.gr.jp/cards/000042/files/2444_10269.html  案内者
terada-koneko   1923  https://www.aozora.gr.jp/cards/000042/files/2336_13491.html  子猫
terada-ike      1924  https://www.aozora.gr.jp/cards/000042/files/2453_11109.html  池
"

# name  law revision id  in force from  title
EGOV="
kenpo       321CONSTITUTION_19470503_000000000000000  1947-05-03  日本国憲法
shohisha    412AC0000000061_20200401_429AC0000000045  2020-04-01  消費者契約法
kojinjoho   415AC0000000057_20211001_502AC0000000044  2021-10-01  個人情報の保護に関する法律
toshokanho  325AC0000000118_20190607_501AC0000000026  2019-06-07  図書館法
"

# repo  commit  dir  suffix  mode  per-repo  license
REPOS="
vuejs-jp/ja.vuejs.org  8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9  src/guide                                  .md          md    6  MIT
mdn/translated-content 5cd5978ecc54b47833d75caaf4184ac6fe7afadc  files/ja/learn/getting_started_with_the_web index.html   html  5  CC-BY-SA-2.5
python/python-docs-ja  8b8263922273c598b11c05d648c4b1296afdf6dd  tutorial                                   .po          po    4  PSF-2.0
"

PY=$(cat <<'EOF'
import base64, hashlib, json, re, sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

MAX, MIN, MIN_KANA = 6000, 800, 400
kana = lambda s: len(re.findall(r"[ぁ-ゟ゠-ヿー]", s))
han = lambda s: len(re.findall(r"[㐀-鿿]", s))
letters = lambda s: sum(c.isalpha() for c in s)

def japanese(s):
    n = max(letters(s), 1)
    return len(s) >= MIN and kana(s) >= MIN_KANA and kana(s) / n >= 0.15 and (kana(s) + han(s)) / n >= 0.35

def clean(t):
    return re.sub(r"[ \t\r\n\xa0]+", " ", t).strip(" 　")

# Collects the text of <p> elements, skipping the subtrees whose tag or class is listed.
class Paras(HTMLParser):
    def __init__(self, skip_cls=(), skip_tags=("sup", "style", "script")):
        super().__init__(); self.skip_cls = skip_cls; self.skip_tags = skip_tags
        self.skip = []; self.paras = []; self.cur = None
    def handle_starttag(self, tag, attrs):
        if tag in ("br", "img", "wbr", "hr", "meta", "link"): return
        cls = dict(attrs).get("class") or ""
        if self.skip or tag in self.skip_tags or any(k in cls for k in self.skip_cls): self.skip.append(tag); return
        if tag == "p": self.cur = []
    def handle_endtag(self, tag):
        if self.skip:
            if tag in self.skip:
                while self.skip.pop() != tag: pass
            return
        if tag == "p" and self.cur is not None:
            t = clean("".join(self.cur))
            if t: self.paras.append(t)
            self.cur = None
    def handle_data(self, d):
        if self.cur is not None and not self.skip: self.cur.append(d)

# Aozora: the lines of the main_text block, without ruby readings and editor notes.
class Aozora(HTMLParser):
    def __init__(self):
        super().__init__(); self.depth = 0; self.skip = 0; self.lines = [[]]
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if not self.depth:
            if tag == "div" and a.get("class") == "main_text": self.depth = 1
            return
        if tag == "div": self.depth += 1
        if tag == "br": self.lines.append([])
        if tag in ("rt", "rp") or (tag == "span" and a.get("class") == "notes"): self.skip += 1
    def handle_endtag(self, tag):
        if not self.depth: return
        if tag == "div": self.depth -= 1
        if tag in ("rt", "rp", "span") and self.skip: self.skip -= 1
    def handle_data(self, d):
        if self.depth and not self.skip: self.lines[-1].append(d)

def macro(m):
    a = re.match(r'\s*\w+\s*\(\s*["\']([^"\']*)["\']', m.group(1))
    return a.group(1) if a else ""

def po(raw):
    out, cur, key = [], {"msgid": "", "msgstr": ""}, None
    unq = lambda s: re.sub(r'\\(.)', lambda m: {"n": "\n", "t": "\t"}.get(m.group(1), m.group(1)), s[1:-1])
    def flush():
        if cur["msgid"] and cur["msgstr"].strip(): out.append(cur["msgstr"].strip())
    for line in raw.split("\n"):
        line = line.strip()
        m = re.match(r'(msgid|msgstr)\s+(".*")$', line)
        if m:
            if m.group(1) == "msgid": flush(); cur = {"msgid": "", "msgstr": ""}
            key = m.group(1); cur[key] = unq(m.group(2))
        elif line.startswith('"') and key:
            cur[key] += unq(line)
        elif not line.startswith("#~"):
            if not line: key = None
    flush()
    return out

def egov(raw):
    root = ET.fromstring(base64.b64decode(json.loads(raw)["law_full_text"]))
    text = lambda e: "".join(e.itertext()).strip() if e is not None else ""
    def sentences(e):
        return "　".join(clean("".join(s.itertext())) for s in e.iter("Sentence"))
    paras = []
    for pre in root.iter("Preamble"):
        paras += [sentences(p) for p in pre.iter("Paragraph")]
    for main in root.iter("MainProvision"):
        for art in main.iter("Article"):
            head = " ".join(x for x in (text(art.find("ArticleCaption")), text(art.find("ArticleTitle"))) if x)
            for i, p in enumerate(art.findall("Paragraph")):
                num = text(p.find("ParagraphNum"))
                body = sentences(p.find("ParagraphSentence")) if p.find("ParagraphSentence") is not None else ""
                lead = head if i == 0 else num
                paras.append("　".join(x for x in (lead, body) if x))
                for it in p.findall("Item"):
                    paras.append("　".join(x for x in (text(it.find("ItemTitle")), sentences(it.find("ItemSentence"))) if x))
    return [p for p in paras if p]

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

def paras_of(mode, raw):
    if mode == "md": return blocks(raw)
    if mode == "po": return po(raw)
    if mode == "html":
        g = Paras(); g.feed(raw)
        return [t for t in (clean(re.sub(r"\{\{(.*?)\}\}", macro, p)) for p in g.paras) if t]
    if mode == "wiki":
        g = Paras(skip_cls=("reference", "mw-editsection", "noprint", "mw-ref"))
        g.feed(json.loads(raw)["parse"]["text"]); return g.paras
    if mode == "aozora":
        g = Aozora(); g.feed(raw)
        return [t for t in (clean("".join(l)) for l in g.lines) if t]
    if mode == "egov": return egov(raw)
    sys.exit(f"unknown mode {mode}")

mode, src, stem, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
first_only = len(sys.argv) > 5
enc = "shift_jis" if mode == "aozora" else "utf-8"
raw = open(src, encoding=enc, errors="replace").read()
if stem == "-":
    sys.exit(0 if japanese("\n\n".join(paras_of(mode, raw))) else 1)
n = 0
for part in split(paras_of(mode, raw)):
    if not japanese(part): continue
    n += 1
    name = f"{stem}-{n}.md"
    open(f"{out}/{name}", "w", encoding="utf-8").write(part)
    print(name, hashlib.sha256(part.encode("utf-8")).hexdigest())
    if first_only: break
EOF
)

echo "$WIKI" | while read -r name rev date page; do
  [ -n "$name" ] || continue
  json="$WORK/wiki-$name-$rev.json"
  [ -s "$json" ] || curl -sfL --max-time 60 -A "corpus-fetch/1.0" -o "$json" \
    "https://ja.wikipedia.org/w/api.php?action=parse&oldid=$rev&prop=text&format=json&formatversion=2"
  python3 -c "$PY" wiki "$json" "wiki-$name" "$OUT" first | while read -r f; do
    echo "$f https://ja.wikipedia.org/w/index.php?oldid=$rev $date CC-BY-SA-3.0 $page"
  done
done

echo "$AOZORA" | while read -r name year url title; do
  [ -n "$name" ] || continue
  html="$WORK/aozora-$name.html"
  [ -s "$html" ] || curl -sfL --max-time 60 -o "$html" "$url"
  python3 -c "$PY" aozora "$html" "aozora-$name" "$OUT" first | while read -r f; do
    echo "$f $url $year public-domain(Terada,1935) $title"
  done
done

echo "$EGOV" | while read -r name rid date title; do
  [ -n "$name" ] || continue
  json="$WORK/egov-$rid.json"
  [ -s "$json" ] || curl -sfL --max-time 120 -o "$json" "https://laws.e-gov.go.jp/api/2/law_data/$rid?law_full_text_format=xml"
  python3 -c "$PY" egov "$json" "egov-$name" "$OUT" first | while read -r f; do
    echo "$f https://laws.e-gov.go.jp/law/$rid $date no-copyright(Art.13) $title"
  done
done

echo "$REPOS" | while read -r repo commit dir suffix mode per license; do
  [ -n "$repo" ] || continue
  src="$WORK/${repo//\//_}"
  if [ ! -d "$src/.git" ]; then
    git clone --quiet --filter=blob:none --no-checkout "https://github.com/$repo" "$src"
  fi
  git -C "$src" sparse-checkout set --no-cone "/$dir/" 2>/dev/null || true
  git -C "$src" checkout --quiet "$commit"
  date=$(git -C "$src" log -1 --format=%cI)
  [[ $date < 2022-01-01 ]] || { echo "$repo $commit is dated $date, not before 2022" >&2; exit 1; }
  n=0
  while IFS= read -r f; do
    [ "$n" -lt "$per" ] || break
    python3 -c "$PY" "$mode" "$src/$f" - - || continue
    stem="${repo#*/}__${f//\//_}"; stem=${stem%"$suffix"}; stem=${stem%_}
    python3 -c "$PY" "$mode" "$src/$f" "$stem" "$OUT" | while read -r name; do
      echo "$name https://github.com/$repo/blob/$commit/$f ${date%%T*} $license $f"
    done
    n=$((n + 1))
  done < <(git -C "$src" ls-files -- "$dir" | grep -E "${suffix//./\\.}\$" | LC_ALL=C sort)
done

n=$(find "$OUT" -name '*.md' ! -name SOURCES.md | wc -l | tr -d ' ')
[ "$n" -eq "$EXPECTED" ] || { echo "wrote $n files, expected $EXPECTED" >&2; exit 1; }
