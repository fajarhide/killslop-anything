このページは機械翻訳をもとに作りました。ネイティブの方によるレビューと、訳を直す PR を歓迎します。
This page is a machine-assisted translation, and native review and PRs are welcome.

<div align="center">

<h1><img src="assets/wordmark.svg" width="440" alt="killslop-anything"></h1>

文章の中の AI っぽさを見つけて直し、修正前と修正後の比較で直ったことを示します。

[English](README.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh.md) · 日本語

[![ci](https://img.shields.io/github/actions/workflow/status/fajarhide/killslop-anything/ci.yml?branch=main&style=flat-square&label=ci&labelColor=0b1220)](https://github.com/fajarhide/killslop-anything/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/killslop-anything?style=flat-square&color=b6ff3b&labelColor=0b1220&logo=npm&logoColor=white)](https://www.npmjs.com/package/killslop-anything)
[![Node.js](https://img.shields.io/badge/Node.js-18.3%2B-b6ff3b?style=flat-square&labelColor=0b1220&logo=node.js&logoColor=white)](#クイックスタート)
[![MIT license](https://img.shields.io/badge/license-MIT-b6ff3b?style=flat-square&labelColor=0b1220)](LICENSE)

</div>

<p align="center"><img src="assets/poster.png" width="840" alt="修正前：showcase/prose-en/2/before.md はスコア 100 で、11 件の指摘が番号付きで強調されています。修正後：書き直した文章はスコア 0 で、11 件すべてが直っています。右側には killslop-anything のロゴと説明があります。AI っぽさを見つけて直し、差分を見せる。英語、インドネシア語、中国語、日本語の文章、コミット、PR、コード、Web UI に対する 109 のルール。文章中のコードブロック、インラインコード、URL は読み飛ばす。修正前と修正後の差分とスコアで修正を証明する。npx killslop-anything check README.md"></p>

killslop-anything は、英語、インドネシア語、中国語、日本語の文章、コミットメッセージ、PR の説明文を調べ、機械が書いたように読める言い回しを見つけます。日本語なら冒頭の `近年、〜が注目を集めています`、`重要な役割を果たします`、`まず` `次に` `最後に` の型、締めの `いかがでしたか？` や `参考になれば幸いです` が対象です。英語の `delve` や `Great question!`、多すぎるダッシュも見つけます。0.2.0 からは、AI アシスタントがソースコードに残したコメントや消し忘れも調べられるようになりました。対応言語は Go、Rust、PHP、JavaScript、TypeScript、shell、Terraform です。日本語の文章は 0.5.0 から対応し、ブログ記事と技術文書を主な対象にしています。0.6.0 からは Web UI のソース（CSS、Tailwind のクラス、HTML、JSX、TSX、Vue、Svelte、Astro）も調べます。対象は、生成されたランディングページによくある見た目で、紫のグラデーション、グラデーションの文字、見出しの上のお知らせピル、同じ形のアイコンカードの並びなどです。指摘には行番号、ルール名、該当する語句が付きます。書き直しは普段使っているコーディングエージェントに任せるので、このツールはオフラインで動き、モデルを呼ばず、費用もかかりません。

[クイックスタート](#クイックスタート) · [例](#修正前と修正後) · [コマンド](#コマンド) · [CI で使う](#ci-で使う) · [エージェントスキル](#エージェントスキル) · [ルール](#ルール) · [よくある質問](#よくある質問) · [ロードマップ](#ロードマップ) · [変更履歴](CHANGELOG.md)

## クイックスタート

インストールは要りません。Markdown かテキストのファイルを指定して実行します。

```sh
npx killslop-anything check draft.md
```

```text
draft.md:1:1 warn prose.ja.emoji-heading emoji in heading "# 🚀 チームでコードレビューを始めて分かったこと"
draft.md:3:1 info prose.ja.era-opener 時代の前置き "近年、コードレビューが注目を集めています"
draft.md:5:49 info prose.ja.inflated-significance 意義の誇張 "重要な役割を果たし"
draft.md:7:1 info prose.ja.first-second-last まず 次に 最後に "まず"
...
draft.md:13:1 info prose.ja.seo-closer いかがでしたか "いかがでしたか？"
draft.md:13:9 info prose.ja.helpful-closer 締めの定型句 "この記事が参考になれば幸いです。"
draft.md: score 78 (prose-ja, 14 findings)
```

スコアは 0（問題なし）から 100 までです。次に、直せるところを直します。

1. `npx killslop-anything fix --write draft.md` で、機械的に直せる箇所を安全に直します。日本語では、リンクに付いた `utm_source=chatgpt.com` と `turn0search0` のような引用の残りを消します。
2. 残りは[スキル](#エージェントスキル)を使ってコーディングエージェントに書き直してもらいます。たとえば「draft.md の AI っぽさを直して、差分を見せて」と頼みます。
3. `npx killslop-anything diff before.md after.md` で変更点が表示され、最後の行にスコアの変化が出ます。例：`score 78 -> 0 (14 findings fixed)`。

Node.js 18.3 以降が必要です。短い `killslop` コマンドを使うには `npm install -g killslop-anything` を実行してください。

## 修正前と修正後

どの例も [showcase/](showcase/) にある実際のファイルです。テストでは、修正後のスコアが修正前より低いことを毎回確かめています。

### 日本語の文章

<p align="center"><img src="assets/compare-ja.png" width="100%" alt="日本語の文章の修正前と修正後。修正前：スコア 78、指摘 14 件（emoji-heading、era-opener、inflated-significance、first-second-last、stock-phrase、seo-closer、helpful-closer）。修正後：スコア 0、指摘 0 件。レビューの三つのルールと、本番の不具合が月 8 件から 3 件に減ったことをそのまま書いています。差分：score 78 -> 0 (14 findings fixed)。"></p>

[showcase/prose-ja/2](showcase/prose-ja/2) は設定ファイルの説明ページの例で、スコアは 100 から 0 に下がります。

### 英語の文章

<p align="center"><img src="assets/compare-prose.png" width="100%" alt="英語の文章の修正前と修正後。修正前：スコア 100、指摘 11 件（sycophancy、empty-phrase、banned-words、in-order-to、transition-opener、fake-strong-verb、puffery、summary-ending）。修正後：スコア 0、指摘 0 件。冒頭から具体的な数字とプラグインの働きを書いています。差分：score 100 -> 0 (11 findings fixed)。"></p>

### コミットメッセージ

<p align="center"><img src="assets/compare-commit.png" width="100%" alt="コミットメッセージの修正前と修正後。修正前：スコア 100、指摘 9 件（generic-subject、summary-section、restates-diff、filler-adjectives、key-changes、emoji-bullets、empty-section）。修正後：スコア 0、指摘 0 件。リトライ処理を変えた理由と具体的な上限と下限を書いています。差分：score 100 -> 0 (9 findings fixed)。"></p>

### ソースコード

<p align="center"><img src="assets/compare-code.png" width="100%" alt="TypeScript の修正前と修正後。修正前：スコア 100、指摘 11 件（banner、change-narration、swallowed-error、debug-leftover、placeholder、debug-output、emoji-output、assistant-signoff、dash）。修正後：スコア 0、指摘 0 件。空の catch は、ファイルがない場合以外のエラーを投げ直すようになり、コメントは消すか理由を書くかのどちらかになりました。差分：score 100 -> 0 (11 findings fixed)。"></p>

### Web UI

<p align="center"><img src="assets/compare-ui.png" width="100%" alt="ランディングページの修正前と修正後。killslop shot で描画したもの。修正前：暗い背景に紫からピンクのグラデーション、グラデーションの見出し、お知らせピル、矢印付きのボタン三つ、大きな数字の列、きらめきとロケットのアイコンが付いた同じ形のガラス風カード六枚。ui スコア 100、指摘 44 件で、そのうち一つが ui.cluster の warn。修正後：文言はそのままで、港の海図のような淡い青の背景、紺色の見出し、黄色の主ボタン一つ、ほかの操作は普通のリンク。見出しの横に Pontoon A のバース配置図、数字は桟橋色の茶色の線に挟まれた普通の一文、バース計画のパネル、潮汐表、茶色の線の下に並ぶ四つの機能。ui スコア 0、指摘 0 件。差分：score 100 -> 0 (44 findings fixed)。"></p>

修正後のページは、架空のブランドのための短いデザインメモ [showcase/ui/1/DESIGN.md](showcase/ui/1/DESIGN.md) に沿って作っています。

<details>
<summary>ほかの例：インドネシア語と中国語の文章、PR の説明文、プロジェクトの README、Go と Terraform</summary>

### インドネシア語の文章

<p align="center"><img src="assets/compare-prose-id.png" width="100%" alt="インドネシア語の文章の修正前と修正後。修正前：スコア 100、指摘 12 件（emoji-heading、di-era、puffery、mari-kita、em-dash、stock-words、transition-opener、empty-phrase、superficial-analysis、summary-ending、sycophancy）。修正後：スコア 0、指摘 0 件。具体的なジョブ名、ワーカー数、レイテンシの数字を書いています。差分：score 100 -> 0 (12 findings fixed)。"></p>

### 中国語の文章

<p align="center"><img src="assets/compare-zh.png" width="100%" alt="中国語の文章の修正前と修正後。修正前：スコア 100、指摘 12 件（emoji-heading、era-opener、inflated-significance、stock-phrase、first-second-last、assistant-leftover）。修正後：スコア 0、指摘 0 件。遅い二つのジョブ、三つのワーカー、1,000 リクエスト時に 40 ms の応答を書いています。差分：score 100 -> 0 (12 findings fixed)。"></p>

### PR の説明文

<p align="center"><img src="assets/compare-pr.png" width="100%" alt="PR の説明文の修正前と修正後。修正前：スコア 100、指摘 13 件（summary-section、restates-diff、filler-adjectives、em-dash、banned-words、hedging、key-changes、emoji-bullets、empty-section）。修正後：スコア 0、指摘 0 件。変更の理由、フォールバックの動き、テスト結果を書いています。差分：score 100 -> 0 (13 findings fixed)。"></p>

### プロジェクトの README（英語）

<p align="center"><img src="assets/compare-readme-en.png" width="100%" alt="英語のプロジェクト README の修正前と修正後。修正前：スコア 100、指摘 11 件（emoji-heading、empty-phrase、banned-words、throat-clearing、puffery、em-dash、summary-ending）。修正後：スコア 0、指摘 0 件。キャッシュが何を記録するかと、測ったヒット率をそのまま書いています。差分：score 100 -> 0 (11 findings fixed)。"></p>

### プロジェクトの README（インドネシア語）

<p align="center"><img src="assets/compare-readme-id.png" width="100%" alt="インドネシア語のプロジェクト README の修正前と修正後。修正前：スコア 100、指摘 8 件（emoji-heading、di-era、binary-contrast、stock-words、puffery、em-dash、summary-ending、sycophancy）。修正後：スコア 0、指摘 0 件。キャッシュが何を測るかとヒット率をそのまま書いています。差分：score 100 -> 0 (8 findings fixed)。"></p>

### Go と Terraform

[showcase/code/2](showcase/code/2) は、チャット口調のコメント、番号付きの手順、空の `if err != nil {}` を含む Go の関数です。[showcase/code/3](showcase/code/3) は、変数名を繰り返すだけの説明が並ぶ Terraform モジュールです。どちらもスコアは 100 から 0 に下がります。

</details>

## 調べる内容

| パック | 用途 | ルール数 |
| --- | --- | --- |
| `prose-ja` | 日本語のブログ記事と技術文書 | 14 |
| `prose-en` | 英語のドキュメント、README、記事 | 20 |
| `prose-id` | インドネシア語の文章 | 17 |
| `prose-zh` | 中国語の文章（簡体字と繁体字） | 11 |
| `commit` | Git のコミットメッセージ | 13 |
| `pr` | プルリクエストの説明文 | 10 |
| `code` | Go、Rust、PHP、JavaScript、TypeScript、shell、Terraform のコメントと消し忘れ | 19 |
| `ui` | HTML、JSX、TSX、Vue、Svelte、Astro ファイルの CSS、Tailwind のクラス、マークアップ | 18 |

パックは自動で選ばれます。Git のメッセージには `commit`、UI のファイル（`.css`、`.scss`、`.html`、`.vue`、`.svelte`、`.astro`）には `ui`、`.jsx` と `.tsx` には `code` と `ui` の両方を使い、結果はパックごとに一つずつ出ます。ほかのソースファイルには拡張子に応じて `code`（`.go`、`.rs`、`.php`、`.js`、`.ts`、`.sh`、`.tf` とその仲間、または shell の `#!` 行）を使います。それ以外のテキストは言語を判定して、`prose-en`、`prose-id`、`prose-zh`、`prose-ja` のどれかになります。PR の説明文には Git の件名行がないので `--pack pr` を付けてください。標準入力からソースコードを渡すときは `--lang` を付けます。ルールの一覧は[ルール](#ルール)にあります。

コードブロック、インラインコード、URL、リンク先、HTML コメントは調べません。たとえば `utilize` という語を含むコード例はそのまま残ります。ソースファイルでは、`code` パックはコメントを読みます。デバッグ用の呼び出し、空の `catch` ブロック、出力文字列の絵文字を探すために、コードそのものを読むルールもいくつかあります。自動修正で行うのは、区切り線のコメントと終了マーカーのコメントの削除、コメント内のダッシュの置き換えだけなので、プログラムの動きは変わりません。`.jsx` と `.tsx` のファイルでは報告だけで修正はしません。スキャナーがまだ JSX のテキストを読めないためです。

## コマンド

```sh
killslop check notes.md docs/*.md          # 指摘と 0 から 100 のスコア
killslop check --max-score 10 docs/*.md    # スコアが 10 を超えるファイルがあれば終了コード 1
killslop check --git HEAD                  # 直前のコミットメッセージを調べる
killslop check src/                        # src/ 以下のソースファイルと Markdown すべて
killslop check --files-from changed.txt    # ファイルからパスを読む。1 行 1 件、行範囲は path:3-7,12
killslop check --format github docs/       # GitHub の注釈とジョブのサマリー
gh pr view 12 --json body -q .body | killslop check --pack pr -
killslop fix notes.md                      # 安全な修正を差分として表示
killslop fix --write notes.md              # 修正をファイルに書き込む
killslop diff before.md after.md           # 差分とスコアの変化
killslop rules --pack prose-ja             # 一つのパックのルール一覧
killslop shot before.html after.html       # スクリーンショット、横並びの比較画像、コントラストの確認
```

`shot` は HTML ファイルか URL を二つ受け取り、`before.png`、`after.png`、`compare.png` を書き出します（`--out dir`、`--width 1280`、`--full-page`）。WCAG AA に届かないコントラストの文字は `info` として報告します。Playwright が必要ですが、このパッケージの依存には入っていません。`npm i -D playwright && npx playwright install chromium` で入れてください。

<details>
<summary>終了コード、JSON 出力、スコアの計算式</summary>

- 終了コード：問題がなければ `0`。`error` の指摘（今のところダッシュ）があるか、スコアが `--max-score` を超えると `1`。使い方の誤り、ファイルがない、バイナリファイル、不正な UTF-8 のときは `2`。
- JSON：`--json`（または `--format json`）で `{ path, pack, score, findings }` の配列を出力します。各オブジェクトには `older` もあり、`--files-from` の行範囲の外にある指摘の数を表します（範囲がなければ 0）。オブジェクトはファイルとパックの組ごとに一つなので、`.tsx` のパスは `code` と `ui` で 2 回出てきます。
- スコア：`min(100, round(sum * 1000 / max(50, wordCount)))`。重みは `error = 10`、`warn = 4`、`info = 1` です。50 語の下限があるので、短いコミットが指摘一つで満点になることはありません。日本語の語数は `Intl.Segmenter` で数えます。`ui` のスコアは `ui.cluster` が出ていなければ 0 で、出ていれば `min(100, 20 * D)` です。D はクラスターに含まれる `ui` ルールの種類の数なので、テンプレートに付く `info` でスコアが上がることはありません。
- 色：端末では `fix` と `diff` が色付きで表示されます。`NO_COLOR` を設定すると色なしになります。

</details>

## CI で使う

この GitHub Action は、PR の説明文を `pr` パックで、プルリクエストで追加された行をファイルごとのパックで調べます。指摘は「Files changed」に注釈として表示され、ジョブのサマリーには全体の報告が出ます。初期設定では報告だけで、ステップは成功のまま終わります。head の sha をチェックアウトするので、行番号は PR の差分と一致します。

```yaml
name: killslop
on:
  pull_request:
    types: [opened, synchronize, reopened, edited]
permissions:
  contents: read
  pull-requests: read
jobs:
  killslop:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - uses: fajarhide/killslop-anything@v0
```

| 入力 | 初期値 | 意味 |
| --- | --- | --- |
| `pr-body` | `true` | PR の説明文を `pr` パックで調べる。PR の作成者がボットなら飛ばす。 |
| `files` | `changed` | `changed` は PR で追加された行を調べる。`none` はファイルを調べない。 |
| `fail-on` | `none` | `none` は指摘があっても失敗しない。`error` は error の指摘が一つでもあれば失敗。`score` はスコアが `max-score` を超えるか、error の指摘があれば失敗。 |
| `max-score` | `30` | `fail-on: score` のときだけ使う。 |
| `comment` | `false` | サマリーを PR のコメントとして一つ投稿し、以後はそれを更新する。 |
| `version` | （未設定） | 実行する npm のバージョン。未設定なら、Action の ref にある `package.json` のバージョン。 |
| `exclude` | （空） | 除外するパスの glob（`*`、`**`、`?`）。1 行に 1 件。 |

判定の対象は PR で追加された行だけです。変更されたファイルに前からある指摘は、サマリーに件数として出るだけで、`fail-on` には数えません。差分が大きすぎて GitHub が返さないファイルは飛ばし、そのファイル名をサマリーに書きます。

`comment: true` には `permissions: pull-requests: write` が要ります。フォークからのプルリクエストではトークンが読み取り専用なので、注釈とサマリーは出ますが、コメントは通知を出して飛ばし、ステップは成功します。イベントは `pull_request` を使ってください。この Action が `pull_request_target` を必要とすることはありません。

ほかの CI では CLI を直接実行できます。

```yaml
- run: npx killslop-anything check --max-score 10 README.md docs/*.md
```

このリポジトリでは、自分のプルリクエストでこの Action を動かしています。プッシュのたびに README、CHANGELOG、スキルのファイルにも同じチェックをかけ、自分のソースコードには `code` パックを、自分の UI ファイルには `ui` パックをかけています。

## コミットフック

```sh
killslop hook install           # AI っぽいコミットメッセージに警告を出す
killslop hook install --block   # error の指摘があるコミットを拒否する
killslop hook uninstall
```

フックは `core.hooksPath` に従い、`killslop` が入っていなければ `npx --yes killslop-anything` を使います。自分で書いたものではないフックは、`--force` を付けない限り上書きしません。`--force` のときは古いフックを `commit-msg.killslop-backup` として残し、`hook uninstall` で元に戻します。

## エージェントスキル

問題を見つけるのは CLI の仕事です。書き直しは、パックごとの手順書（レシピ）に沿ってコーディングエージェントが行います。

- スキルを使えるエージェント：`npx skills add fajarhide/killslop-anything`。
- Claude Code：上の方法のほか、[skill/killslop](skill/killslop/SKILL.md) を `~/.claude/skills/` にコピーしても使えます。
- Codex、Cursor などのエージェント：[AGENTS.md](AGENTS.md) を読みます。

あとは普通の言葉で頼むだけです。

```text
README.md の AI っぽさを直して、差分を見せて
直前のコミットメッセージを、Git の履歴は書き換えずに直して
src/ のコメントから AI っぽさを消して。コードはそのままで
PR #12 の説明文を --pack pr で調べて、指摘された所を直して
```

エージェントは `check` を実行し、指摘された部分だけを書き直します（コード、URL、引用は 1 バイトも変えません）。error がなくなるまで `check` を繰り返し、最後にスコアの変化付きの差分を見せます。コミットの場合は新しいメッセージを表示するだけで、amend はあなたに任せます。

## 仕組み

<p align="center"><img src="assets/how-it-works.svg" width="900" alt="killslop-anything の仕組み。入力のテキストか Git のメッセージが四つの段階を通ります。1 Mask でコードブロック、インラインコード、URL、HTML コメントを伏せる。2 Check で入力に合うパックを選び（.tsx ファイルなら code と ui）、1,000 語あたり 0 から 100 のスコアを出す。3 Fix で安全な機械的置き換えをするか、エージェントがパックのレシピに沿って指摘箇所だけを書き直す。出力は unified diff とスコアの変化。"></p>

1. 伏せる：コード、URL、リンク先、HTML コメントをその場で空白に置き換えます。行番号と桁位置はずれません。
2. パックを選ぶ：`--pack` が最優先です。Git のメッセージは `commit`、UI のファイルは `ui`、`.jsx` と `.tsx` は `code` と `ui`、ほかのソースファイルは拡張子で `code`、それ以外は言語判定で `prose-en`、`prose-id`、`prose-zh`、`prose-ja` のどれかになります。
3. 調べてスコアを付ける：各ルールは該当範囲を `error`、`warn`、`info` のどれかで報告し、ファイルには 1,000 語あたりのスコアが付きます。
4. 直すか書き直す：`fix` は安全な置き換えだけを行います。言い回しや構成はエージェントが直し、`diff` でスコアが下がったことを確かめます。

## ルール

重複を除くとルールは 109 個あります。内訳は、最初のリリースからの 47 個、`code` パックの 19 個、`prose-zh` の 11 個、`prose-ja` の 14 個、`ui` の 18 個です。`commit` は `prose-en` の共通ルールを三つ借りていて、`pr` は `commit` から件名行のルール三つを除いたものです。

<details>
<summary>パックごとの全 109 ルール</summary>

#### `prose-ja`（14 ルール）

密度のルールは、一つのファイルで 3 回以上当たり、かつ 1,000 語あたり 4 回以上になったときだけ報告します。両方の条件が必要です。日本語の語数は `Intl.Segmenter` で数えます。

| ルール ID | 重大度 | 自動修正 | 内容 |
| --- | --- | --- | --- |
| `prose.ja.assistant-leftover` | `warn` | なし | 本文に残ったチャットの返答。行頭の `もちろんです！`、`素晴らしい質問ですね`、`AI言語モデルとして`、`私の知識は…時点` |
| `prose.ja.citation-artifact` | `warn` | あり | リンクの `?utm_source=chatgpt.com` と、チャットボットの回答を貼り付けたときに残る `turn0search0` のような引用の印 |
| `prose.ja.emoji-heading` | `warn` | なし | Markdown の見出しに入った飾りの絵文字 |
| `prose.ja.helpful-closer` | `info` | なし | `参考になれば幸いです`、`お役に立てれば幸いです`、`ご不明な点があれば…` で終わる段落 |
| `prose.ja.seo-closer` | `info` | なし | `いかがでしたか？` で始まる段落 |
| `prose.ja.era-opener` | `info` | なし | `現代社会において`、`近年…が注目を集めています` で始まる段落 |
| `prose.ja.first-second-last` | `info` | なし | 一つの段落の中の `まず`、`次に`、`最後に` の型 |
| `prose.ja.stock-phrase` | `info` | なし | `と言えるでしょう`、`と言えます`、`重要なのは`、`注目すべきは`、`することが大切です`、`結論として`、`総じて`（密度） |
| `prose.ja.inflated-significance` | `info` | なし | `重要な役割を果たす`、`欠かせない存在`、`大きな可能性を秘めている`、`不可欠です`（密度） |
| `prose.ja.not-but` | `info` | なし | `単なるXではなくY`、`XではなくYこそ`、`というよりも`（密度） |
| `prose.ja.connector-opener` | `info` | なし | 3 段落以上、かつ全段落の 40% 以上が `さらに`、`加えて`、`一方で`、`そのため`、`結論として`、`総じて`、`また、` で始まる |
| `prose.ja.ending-repeat` | `info` | なし | 一つの段落で、句点の前の 5 文字が同じ文が 4 文以上続く。例：`しています。` |
| `prose.ja.dash-density` | `info` | なし | リズムの癖としてのダッシュ。`――` のような連続は 1 回と数える（密度） |
| `prose.ja.bold-label` | `info` | なし | 太字のラベルとコロンで始まる行。例：`**場所：**`（密度） |

`prose-ja` にはダッシュの `error` がありません。`――` は日本語の正式な記号だからです。`いかがでしたか` も `info` にとどめています。AI が出てくるずっと前から、日本語のブログで使われてきた表現だからです。しきい値は人が書いた日本語のコーパスで決めましたが、ルールはまだネイティブのレビューを受けていません。

#### `prose-en`（20 ルール）

| ルール ID | 重大度 | 自動修正 | 内容 |
| --- | --- | --- | --- |
| `prose.en.em-dash` | `error` | あり | リズム作りに使われる em ダッシュ |
| `prose.en.en-dash` | `error` | あり | 本文中の en ダッシュ |
| `prose.en.banned-words` | `warn` | 一部 | AI がよく使う単語（`delve`、`leverage`、`utilize`、`facilitate`、`robust`、`meticulous` など） |
| `prose.en.binary-contrast` | `warn` | なし | `not X, but Y` や `not just X, it's Y` の型 |
| `prose.en.throat-clearing` | `warn` | なし | `Here's the thing`、`Let me be clear`、`The truth is` |
| `prose.en.faux-insight` | `warn` | なし | `what most people miss`、`nobody tells you` |
| `prose.en.empty-phrase` | `warn` | なし | `it's worth noting`、`in today's landscape`、`let's dive in` |
| `prose.en.in-order-to` | `info` | あり | `to` で済むところの `in order to` |
| `prose.en.superficial-ing` | `warn` | なし | 文末に付く `, highlighting/underscoring/showcasing ...` |
| `prose.en.puffery` | `warn` | なし | `stands as a testament`、`plays a crucial role`、`pivotal milestone` |
| `prose.en.weasel` | `info` | なし | 出典のない `experts agree`、`studies show`、`research shows` |
| `prose.en.summary-ending` | `warn` | なし | 末尾の `In conclusion`、`Overall,`、`In summary` の段落 |
| `prose.en.colon-reveal` | `info` | なし | `The key takeaway: ...` や `The real part: ...` |
| `prose.en.rhetorical-setup` | `warn` | なし | `What if I told you`、`Think about it:`、`Let that sink in` |
| `prose.en.negative-listing` | `warn` | なし | `Not a X. Not a Y.` と積み上げる型 |
| `prose.en.sycophancy` | `warn` | なし | `Great question!`、`Certainly!`、`I hope this helps` |
| `prose.en.emoji-heading` | `warn` | なし | Markdown の見出しに入った飾りの絵文字 |
| `prose.en.bold-sprinkle` | `info` | なし | リストでない段落に太字が三つ以上 |
| `prose.en.fake-strong-verb` | `info` | なし | `is` で済むところの `serves as a` や `stands as a` |
| `prose.en.transition-opener` | `info` | なし | 文頭の `Additionally,`、`Furthermore,`、`Moreover,` |

#### `prose-id`（17 ルール）

| ルール ID | 重大度 | 自動修正 | 内容 |
| --- | --- | --- | --- |
| `prose.id.em-dash` | `error` | あり | インドネシア語の文章中の em ダッシュ |
| `prose.id.en-dash` | `error` | あり | インドネシア語の文章中の en ダッシュ |
| `prose.id.sycophancy` | `warn` | なし | `Tentu saja!`、`Pertanyaan yang bagus`、`Semoga bermanfaat!`、`Semoga membantu ya` |
| `prose.id.mari-kita` | `warn` | なし | `Mari kita selami/jelajahi/telusuri/kupas` |
| `prose.id.di-era` | `warn` | なし | `di era digital/modern/saat ini`、`di dunia yang terus berkembang` |
| `prose.id.binary-contrast` | `info` | なし | `bukan hanya X(,) melainkan Y` や `ini bukan soal X, melainkan Y` |
| `prose.id.empty-phrase` | `warn` | なし | `perlu dicatat bahwa`、`penting untuk diingat`、`tidak dapat dipungkiri` |
| `prose.id.summary-ending` | `warn` | なし | 末尾の `Pada akhirnya,`、`Kesimpulannya,`、`Singkatnya,` の段落 |
| `prose.id.puffery` | `warn` | なし | `memainkan peran penting`、`menjadi bukti nyata`、`tonggak penting` |
| `prose.id.stock-words` | `warn` | なし | `krusial`、`esensial`、`holistik`、`transformatif`、`lanskap` |
| `prose.id.superficial-analysis` | `warn` | なし | `Hal ini menunjukkan/mencerminkan/menegaskan bahwa` |
| `prose.id.weasel` | `info` | なし | 近くに年の書かれていない `para ahli sepakat` や `studi menunjukkan` |
| `prose.id.transition-opener` | `info` | なし | 文頭の `Selain itu,`、`Lebih lanjut,`、`Tidak hanya itu,`、`Tak hanya itu,`。段落頭の `Dengan demikian,`、`Oleh karena itu,` |
| `prose.id.filler` | `info` | なし | `dalam hal ini`、`terkait dengan hal tersebut`、`Adapun` |
| `prose.id.listicle-opener` | `info` | なし | `Berikut adalah beberapa/daftar` |
| `prose.id.promo-words` | `info` | なし | `menghadirkan`、`hadir untuk`、`kian`、`ekosistem`、`sinergi`、`optimal`、`memanfaatkan`、`mulus` |
| `prose.id.emoji-heading` | `warn` | なし | Markdown の見出しに入った飾りの絵文字 |

#### `prose-zh`（11 ルール）

密度のルールは、一つのファイルで 3 回以上当たり、かつ 1,000 語あたりの数が表の値に届いたときだけ報告します。中国語の語数は `Intl.Segmenter` で数えます。

| ルール ID | 重大度 | 自動修正 | 内容 |
| --- | --- | --- | --- |
| `prose.zh.assistant-leftover` | `warn` | 一部 | 本文に残ったチャットの返答：`当然可以！`、`你说得对`、`作为一个AI模型`。末尾の `希望这些内容对你有帮助` の文は修正で消す |
| `prose.zh.citation-artifact` | `warn` | あり | リンクの `?utm_source=chatgpt.com` と `turn0search0` のような引用の印 |
| `prose.zh.emoji-heading` | `warn` | なし | Markdown の見出しに入った飾りの絵文字 |
| `prose.zh.era-opener` | `info` | なし | `在当今这个数字化时代`、`在科技飞速发展的今天` で始まる段落 |
| `prose.zh.first-second-last` | `info` | なし | 一つの段落の中の `首先`、`其次`、`最后` の型 |
| `prose.zh.not-but` | `info` | なし | `不是X，而是Y`、`不只是X，更是Y`、`与其说X，不如说Y`（密度、4） |
| `prose.zh.stock-phrase` | `info` | なし | `值得注意的是`、`综上所述`、`总的来说`、`不难看出`（密度、4） |
| `prose.zh.inflated-significance` | `info` | なし | `至关重要`、`具有重要意义`、`发挥关键作用`、`重塑`、`开启新篇章`（密度、1.5） |
| `prose.zh.connector-opener` | `info` | なし | 3 段落以上、かつ全段落の 40% 以上が `此外`、`然而`、`因此`、`与此同时` で始まる |
| `prose.zh.dash-density` | `info` | なし | リズムの癖としてのダッシュ。U+2014 の連続は 1 回と数える（密度、10.5） |
| `prose.zh.bold-label` | `info` | なし | 太字のラベルとコロンで始まる行。例：`**更快的同步：**`（密度、4） |

`prose-zh` にもダッシュの `error` はありません。二つ続けたダッシュが中国語の正式な記号だからです。こちらのルールも、コーパスでしきい値を決めたうえで、ネイティブのレビューを待っています。

#### `commit`（13 ルール）と `pr`（10 ルール）

| ルール ID | 重大度 | `pr` に含む | 内容 |
| --- | --- | --- | --- |
| `prose.en.em-dash` | `error` | はい | コミットメッセージや PR の説明文の em ダッシュ（自動修正あり） |
| `prose.en.en-dash` | `error` | はい | コミットメッセージや PR の説明文の en ダッシュ（自動修正あり） |
| `prose.en.banned-words` | `warn` | はい | AI がよく使う単語（`utilize`、`leverage`、`robust` など） |
| `commit.subject-length` | `warn` | いいえ | 72 文字を超える件名行 |
| `commit.subject-period` | `info` | いいえ | ピリオドで終わる件名行 |
| `commit.generic-subject` | `warn` | いいえ | 中身のわからない件名（`Update`、`fix bug`、`WIP`、`refactor`） |
| `commit.restates-diff` | `warn` | はい | `This commit/PR adds/updates/introduces ...` |
| `commit.summary-section` | `warn` | はい | `## Summary` と `## Changes` の組み合わせ、または `In summary` |
| `commit.key-changes` | `warn` | はい | `## Key Changes` や `Key improvements:` の見出し |
| `commit.emoji-bullets` | `warn` | はい | 決まった絵文字で始まるリスト項目 |
| `commit.filler-adjectives` | `warn` | はい | `comprehensive`、`seamless`、`seamlessly`、`enhanced` |
| `commit.hedging` | `info` | はい | `should hopefully`、`might potentially`、`could possibly` |
| `commit.empty-section` | `warn` | はい | 中身が空、`None`、`N/A`、`-` だけの見出し |

#### `code`（19 ルール）

| ルール ID | 重大度 | 自動修正 | 内容 |
| --- | --- | --- | --- |
| `code.placeholder` | `error` | なし | 書かれていないコード：`// ... rest of code`、`// existing code here`、`// your code here` |
| `code.todo-macro` | `warn` | なし | テスト以外のコードにある Rust の `todo!()` |
| `code.assistant-signoff` | `warn` | なし | コメントの中のチャット返答：`Hope this helps`、`let me know if`、`as you can see` |
| `code.restating-comment` | `warn` | なし | 次の行をなぞるだけのコメント。例：`counter++` の上の `// increment counter` |
| `code.dash` | `warn` | あり | コメントの中の em ダッシュや en ダッシュ |
| `code.debug-leftover` | `warn` | なし | `debugger`、`console.debug`、`console.log("here")`、`dbg!`、`var_dump`、`dd(`、`spew.Dump` |
| `code.emoji-output` | `warn` | なし | 出力文字列の絵文字：`echo "✅ Done!"` |
| `code.tf-restating-description` | `warn` | なし | `instance_type` に付いた Terraform の `description = "The instance type"` |
| `code.change-narration` | `info` | なし | 編集の経緯：`// Added retry to handle timeout`、`// Updated as requested` |
| `code.assistant-voice` | `info` | なし | `Let's`、`Note that`、`This function is responsible for`、`robust`、`seamless`、`leverage` |
| `code.swallowed-error` | `info` | なし | 中にコメントのない空の `catch (e) {}`、`Err(_) => {}`、`if err != nil {}` |
| `code.debug-output` | `info` | なし | デバッグ用かもしれない出力：素の `console.log`、Go の `fmt.Print*("DEBUG`、`set -x` |
| `code.banner` | `info` | あり | 区切り線：`// ===== Helpers =====` |
| `code.end-marker` | `info` | あり | `// end if`、`} // end for` |
| `code.empty-label` | `info` | なし | `// Main logic`、`# Helper functions`、`// Variables` |
| `code.step-narration` | `info` | なし | `// Step 1: ...`、`// Step 2: ...` |
| `code.vague-todo` | `info` | なし | `// TODO: improve this`、`# FIXME later` |
| `code.emoji-comment` | `info` | なし | コメントの中の絵文字 |
| `code.ts-escape-hatch` | `info` | なし | `@ts-ignore`、`@ts-nocheck`、`as any` |

`change-narration`、`assistant-voice`、`swallowed-error` は `info` です。丁寧に書かれた人のコードにも同じ形（「Note that」や、わざと空にした `catch`）が出てくるからです。報告には出ますが、それだけでビルドを落とすことはありません。

#### `ui`（18 ルール）

一つひとつの見た目は `info` です。Bootstrap、Flowbite、shadcn/ui などのテンプレートも、そのままの形でこのうちいくつかを使っているからです。`warn` は `ui.cluster` だけで、一つのファイルで 4 種類以上の `ui` ルールが当たり、その中に強いルール（紫のグラデーション、グラデーションの文字、ずれのない発光の影、クリーム色とテラコッタ、中黒でつないだメタ情報、空白付きダッシュのラベル）が一つ以上あるときに出ます。`ui` のルールに自動修正はありません。

| ルール ID | 重大度 | 内容 |
| --- | --- | --- |
| `ui.cluster` | `warn` | 一つのファイルに 4 種類以上の `ui` の見た目があり、一つ以上が強いルール |
| `ui.purple-gradient` | `info` | 紫、すみれ色、藍色からピンク、青、シアンへのグラデーション（`from-purple-600 to-pink-500`、`linear-gradient`） |
| `ui.gradient-text` | `info` | グラデーションで塗った文字（`bg-clip-text text-transparent`） |
| `ui.glow-shadow` | `info` | ずれのない鮮やかな色の影、または `shadow-purple-500/50` のような色付きの影のクラス |
| `ui.cream-terracotta` | `info` | クリーム色の背景にテラコッタや粘土色のアクセント |
| `ui.middle-dot-meta` | `info` | 前後に空白のある中黒で三つ以上の項目をつないだもの |
| `ui.spaced-dash-label` | `info` | 大文字のラベルの後に空白付きの em ダッシュや en ダッシュ |
| `ui.emoji-icons` | `info` | 見出し、リスト項目、ナビのリンク、ボタンのアイコン代わりの絵文字 |
| `ui.placeholder-people` | `info` | story、fixture、テスト以外にある `John Doe`、`Jane Doe`、`+1 (555)` |
| `ui.glass-stack` | `info` | 一つのファイルにぼかした半透明のパネルが三つ以上 |
| `ui.eyebrow-caps` | `info` | 見出しのすぐ上にある、字間の広い小さな大文字のラベル |
| `ui.hero-pill` | `info` | `h1` のすぐ上にある枠付きの丸いピル |
| `ui.arrow-buttons` | `info` | 矢印で終わるボタンやリンクが三つ以上 |
| `ui.icon-card-grid` | `info` | 同じクラスでアイコン付きのカードが 3 枚か 6 枚並んだグリッド |
| `ui.uniform-card-kit` | `info` | 同じ大きな角丸と影を持つ隣り合ったカードが三つ以上 |
| `ui.stat-banner` | `info` | 大きな数字と短いラベルが 3 つか 4 つ並んだ列（`99.9%`、`10K+`） |
| `ui.fake-terminal` | `info` | ウィンドウの枠をまねた赤、黄、緑の丸 |
| `ui.sparkle-icons` | `info` | `Sparkles`、`Zap`、`Rocket`、`Bot`、`Wand2` を機能のアイコンとして三つ以上 |

</details>

## 精度

良い文章を誤って指摘するのは、AI っぽさを一つ見逃すより悪いことです。そのため、ルールと実際の文章が食い違ったときは、ルールのほうを狭めます。テストでそれを守っています。

| チェック | 範囲 | 基準 |
| --- | --- | --- |
| ルールのサンプル | 109 ルール、サンプルファイル 427 個（英語 `58`、インドネシア語 `52`、中国語 `53`、日本語 `62`、commit `25`、コード `110`、UI `67`） | どのルールも `flag*` のサンプルを指摘し、よく似た `clean*` のサンプルは指摘しない |
| 人が書いたコーパス | 人の文章 40 本（英語 `10`、インドネシア語 `10`、コミット `20`）、中国語 51 本（公文書 `23`、技術文書 `20`、文学 `8`）、日本語 35 本（技術文書と Wikipedia `27`、随筆と法令 `8`）、オープンソース 15 プロジェクトのソースファイル 74 個。すべて 2022 年より前のもの | `error` と `warn` はゼロ。中国語と日本語は、どの重大度の指摘もゼロ |
| UI のコーパス | 7 プロジェクトの人が作った UI ファイル 43 個（すべて 2021-06-29 より前）と、そのままのテンプレートのファイル 27 個（Bootstrap、Start Bootstrap、Flowbite、Tailwind Labs、shadcn/ui） | `ui` の `warn` と `error` はゼロ、ui スコアは 0。`info` は出てもよく、数を記録する |
| ショーケース | 修正前と修正後の組 15 組 | どの修正後もスコアが下がり、`error` はゼロ |

0.2.0 の前には、`code` パックを大きなオープンソース 21 プロジェクトの 27,540 ファイルでも動かしました（言語ごとに 3 プロジェクト、2022 年より前のタグ）。七つの言語すべてで `error` はゼロでした。

## よくある質問

- AI 判定ツールを通すために使えますか？いいえ、今後も対応しません。ルールが指摘するのは文章をあいまいにする癖で、読み手が 1 行ずつ確かめられるものです。誰が書いたかを推測することはしません。
- 文章をどこかに送りますか？送りません。`check`、`fix`、`diff`、フックは手元でオフラインのまま動きます。
- `fix` はコードブロックや URL を変えますか？変えません。ルールや修正が動く前に伏せてあります。
- `fix` はソースコードを変えますか？変えません。ソースファイルで行うのは、区切り線と終了マーカーのコメントの削除と、コメント内のダッシュの置き換えだけです。`.jsx` と `.tsx` では何も変えず、それ以外はレシピに沿ってエージェントが直します。
- `--pack commit` で PR の説明文の 1 行目が指摘されたのはなぜですか？`commit` は 1 行目を Git の件名行として扱うからです。PR の説明文には `--pack pr` を使ってください。
- 短い下書きで言語の判定が外れます。`--pack prose-en`、`--pack prose-id`、`--pack prose-zh`、`--pack prose-ja` のどれかを付けてください。複数の言語が混ざった下書きでも、動く文章パックは一つだけです。
- 日本語のルールは誰が確かめましたか？まだネイティブのレビューは受けていません。ルールは日本語の記事が挙げる AI っぽさの特徴から作り、人が書いた日本語のコーパスで指摘がゼロになるよう調整しました。誤った指摘を見つけたら issue で教えてください。
- `ui` パックで Bootstrap や shadcn/ui のページのビルドが落ちますか？落ちません。テンプレートをそのまま使ったページに付くのは `info` だけで、ui スコアは 0 です。`ui.cluster` の warn が出るのは、多くの見た目を一つのファイルに重ねたときだけです。
- 更新するには？`npx killslop-anything@latest check ...` か `npm update -g killslop-anything` を使います。

## ロードマップ

「anything」が指すのは十の分野です。最初のリリースで最初の三つに対応し、0.2.0 でコード、0.3.0 で中国語の文章、0.4.0 で GitHub Action、0.5.0 で日本語の文章、0.6.0 で Web UI を加えました。残りは次の順で予定しています。

| 分野 | 状況 |
| --- | --- |
| 英語の文章、インドネシア語の文章、コミットメッセージ、PR の説明文 | 最初のリリースで提供中 |
| コード | 2 番目のリリース、0.2.0 で提供中 |
| 中国語の文章（`prose-zh`） | 0.3.0 で提供中。ルールはネイティブのレビュー待ち |
| GitHub Action | 0.4.0 で提供中 |
| 日本語の文章（`prose-ja`） | 0.5.0 で提供中。ルールはネイティブのレビュー待ち |
| Web UI（`ui`） | 0.6.0 で提供中 |
| ドキュメントと図 | 3 番目のリリース |
| モデルのランキングと Web デモ | 4 番目のリリース |
| ブラウザ拡張、モーション、動画 | 5 番目のリリース |

各リリースで加わるものと、まだ出ていない分野の理由は [ROADMAP.md](ROADMAP.md)（英語）にあります。

## 似たプロジェクト

[kill-ai-slop](https://github.com/yetone/kill-ai-slop) と [unslop-anything](https://github.com/erkamyaman/unslop-anything) は UI と製品の文言が対象です。[stop-slop](https://github.com/hardikpandya/stop-slop) や [no-ai-slop](https://github.com/petergyang/no-ai-slop) のようなスキルは、エージェントが従うプロンプトです。killslop-anything はテスト済みの決まったルール、スコア、修正前と修正後の比較を持つ CLI で、予定している十の分野にまたがります。インドネシア語、コミットメッセージ、PR の説明文のパックは最初のリリースからあります。

## クレジット

ルールの考え方は以下のプロジェクトから得ました。ここにあるルールは一から書いたものです。

- [no-ai-slop](https://github.com/petergyang/no-ai-slop)（MIT）：単語リストと英語のパターンの大半
- [stop-slop](https://github.com/hardikpandya/stop-slop)（MIT）
- [impeccable](https://github.com/pbakaus/impeccable)（Apache-2.0）
- [hallmark](https://github.com/Nutlope/hallmark)（MIT）
- [anti-slop by miqdadbadjuber](https://github.com/miqdadbadjuber/anti-slop)（MIT）
- [unprompted](https://github.com/mocasus/unprompted)（MIT）
- [unslop-anything](https://github.com/erkamyaman/unslop-anything)（MIT）
- [anti-slop by dmmulroy](https://github.com/dmmulroy/anti-slop)（MIT）
- [humanizer-indonesia](https://github.com/adhiprib/humanizer-indonesia)（MIT）：AI 判定ツールの回避に手を貸さないという方針
- [desloppify](https://github.com/peteromallet/desloppify)（独自ライセンス）：`code` パックの考え方だけを参考にし、コードや語句リストはコピーしていません
- [Wikipedia:AI生成文的特徵](https://zh.wikipedia.org/wiki/Wikipedia:AI生成文的特徵)（CC BY-SA）：`prose-zh` パックの考え方だけ
- [humanizer-zh by ninggui](https://github.com/ninggui/humanizer-zh) と [humanizer-zh by deedeekong07-alt](https://github.com/deedeekong07-alt/humanizer-zh)（MIT）：`prose-zh` パックの考え方だけ
- [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing)（CC BY-SA）：`prose-ja` のチャットの残りと引用の残りの考え方だけ

## ライセンス

MIT：[LICENSE](LICENSE)
