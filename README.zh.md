本页由机器辅助翻译，欢迎母语读者审校，也欢迎提交 PR 改进译文。
This page is a machine-assisted translation, and native review and PRs are welcome.

<div align="center">

<h1><img src="assets/wordmark.svg" width="440" alt="killslop-anything"></h1>

找出文字里的 AI 腔，改掉它，再用前后对比证明改好了。

[English](README.md) · [Bahasa Indonesia](README.id.md) · 简体中文 · [日本語](README.ja.md)

[![ci](https://img.shields.io/github/actions/workflow/status/fajarhide/killslop-anything/ci.yml?branch=main&style=flat-square&label=ci&labelColor=0b1220)](https://github.com/fajarhide/killslop-anything/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/killslop-anything?style=flat-square&color=b6ff3b&labelColor=0b1220&logo=npm&logoColor=white)](https://www.npmjs.com/package/killslop-anything)
[![Node.js](https://img.shields.io/badge/Node.js-18.3%2B-b6ff3b?style=flat-square&labelColor=0b1220&logo=node.js&logoColor=white)](#快速开始)
[![MIT license](https://img.shields.io/badge/license-MIT-b6ff3b?style=flat-square&labelColor=0b1220)](LICENSE)

</div>

<p align="center"><img src="assets/poster.png" width="840" alt="修改前：showcase/prose-en/2/before.md 得分 100，11 处问题已高亮并编号。修改后：重写版本得分 0，11 处问题全部修好。右侧是 killslop-anything 字标和说明：找出 AI 腔，改掉它，展示差异。109 条规则，覆盖英文、印尼文、中文和日文文章、提交信息、PR、代码和网页界面。跳过代码块、行内代码和网址。用前后差异和得分证明修改有效。npx killslop-anything check README.md"></p>

killslop-anything 检查英文、印尼文和中文文章、提交信息和 PR 描述，找出让文字读起来像机器写的说法：`值得注意的是`、`首先` `其次` `最后`、结尾的 `希望这些内容对你有帮助`、英文的 `delve` 和 `Great question!`、滥用的破折号。从 0.2.0 起，它还检查 AI 助手在源代码里留下的注释和残留，支持 Go、Rust、PHP、JavaScript、TypeScript、shell 和 Terraform。从 0.3.0 起支持中文，简体和繁体都能检查。从 0.5.0 起支持面向博客和文档的日文：`近年、〜が注目を集めています`、`重要な役割を果たします`、结尾的 `いかがでしたか？`。从 0.6.0 起检查网页界面源码（CSS、Tailwind 类名、HTML、JSX、TSX、Vue、Svelte 和 Astro），找出生成式落地页的默认样式：紫色渐变、渐变文字、标题上方的公告胶囊、一排相同的图标卡片。每条结果都写明行号、规则和原文。重写交给你已经在用的编程智能体，所以工具完全离线运行，从不调用模型，也不花钱。

[快速开始](#快速开始) · [示例](#前后对比) · [命令](#命令) · [在 CI 中使用](#在-ci-中使用) · [智能体技能](#智能体技能) · [规则](#规则) · [常见问题](#常见问题) · [路线图](#路线图) · [更新日志](CHANGELOG.md)

## 快速开始

无需安装。对任意 Markdown 或文本文件运行：

```sh
npx killslop-anything check draft.md
```

```text
draft.md:1:1 warn prose.zh.emoji-heading emoji in heading "# 🚀 一文读懂消息队列"
draft.md:3:1 info prose.zh.era-opener 时代开场白 "在当今这个数字化时代"
draft.md:3:19 info prose.zh.inflated-significance 夸大意义 "至关重要"
draft.md:3:24 info prose.zh.stock-phrase 套话 "值得注意的是"
...
draft.md:7:24 info prose.zh.stock-phrase 套话 "综上所述"
draft.md:7:42 warn prose.zh.assistant-leftover 聊天回复残留 "希望这些内容对你有帮助！"
draft.md: score 100 (prose-zh, 12 findings)
```

得分从 0（干净）到 100。接下来能改的就改掉：

1. `npx killslop-anything fix --write draft.md` 应用安全的机械修复，比如删掉结尾的 `希望这些内容对你有帮助！`，去掉链接里的 `utm_source=chatgpt.com`。
2. 让你的编程智能体按照[技能](#智能体技能)重写其余部分：“清理 draft.md 里的 AI 腔，然后给我看 diff”。
3. `npx killslop-anything diff before.md after.md` 显示改动，最后一行是得分变化，例如 `score 100 -> 0 (12 findings fixed)`。

需要 Node.js 18.3 或更高版本。想用短命令 `killslop`，运行 `npm install -g killslop-anything`。

## 前后对比

每一组都是 [showcase/](showcase/) 里的真实文件，测试会检查每个修改后的版本得分都低于修改前。

### 中文文章

<p align="center"><img src="assets/compare-zh.png" width="100%" alt="中文文章修改前后对比。修改前：得分 100，12 处问题（emoji-heading、era-opener、inflated-significance、stock-phrase、first-second-last、assistant-leftover）。修改后：得分 0，没有问题，直接写出两类慢任务、三个后台 worker，以及 1000 个并发请求下 40 毫秒的响应时间。差异：score 100 -> 0 (12 findings fixed)。"></p>

### 英文文章

<p align="center"><img src="assets/compare-prose.png" width="100%" alt="英文文章修改前后对比。修改前：得分 100，11 处问题（sycophancy、empty-phrase、banned-words、in-order-to、transition-opener、fake-strong-verb、puffery、summary-ending）。修改后：得分 0，没有问题，开头直接给出具体数字和插件的作用。差异：score 100 -> 0 (11 findings fixed)。"></p>

### 提交信息

<p align="center"><img src="assets/compare-commit.png" width="100%" alt="提交信息修改前后对比。修改前：得分 100，9 处问题（generic-subject、summary-section、restates-diff、filler-adjectives、key-changes、emoji-bullets、empty-section）。修改后：得分 0，没有问题，写明为什么要改重试逻辑以及具体的上下限。差异：score 100 -> 0 (9 findings fixed)。"></p>

### 源代码

<p align="center"><img src="assets/compare-code.png" width="100%" alt="TypeScript 修改前后对比。修改前：得分 100，11 处问题（banner、change-narration、swallowed-error、debug-leftover、placeholder、debug-output、emoji-output、assistant-signoff、dash）。修改后：得分 0，没有问题，空的 catch 现在会重新抛出除文件不存在以外的所有错误，注释要么删掉，要么说明原因。差异：score 100 -> 0 (11 findings fixed)。"></p>

### 网页界面

<p align="center"><img src="assets/compare-ui.png" width="100%" alt="落地页修改前后对比，用 killslop shot 渲染。修改前：深色页面，紫到粉的渐变、渐变标题文字、公告胶囊、三个带箭头的按钮、一排大数字和六张相同的玻璃卡片，配闪光和火箭图标；ui 得分 100，44 处问题，其中一条是 ui.cluster 警告。修改后：文案不变，浅蓝的港口海图底色、深蓝标题、一个黄色主按钮，其他操作改成普通链接；标题旁是 Pontoon A 的泊位图，数字写进两条码头棕色线之间的一句普通的话，下面是泊位规划面板、潮汐表和四个以棕色线分隔的功能；ui 得分 0，没有问题。差异：score 100 -> 0 (44 findings fixed)。"></p>

修改后的页面依照 [showcase/ui/1/DESIGN.md](showcase/ui/1/DESIGN.md)，这是为这个虚构品牌写的简短设计说明。

<details>
<summary>更多示例：印尼文和日文文章、PR 描述、项目 README、Go 和 Terraform</summary>

### 印尼文文章

<p align="center"><img src="assets/compare-prose-id.png" width="100%" alt="印尼文文章修改前后对比。修改前：得分 100，12 处问题（emoji-heading、di-era、puffery、mari-kita、em-dash、stock-words、transition-opener、empty-phrase、superficial-analysis、summary-ending、sycophancy）。修改后：得分 0，没有问题，写明具体任务、worker 数量和延迟数字。差异：score 100 -> 0 (12 findings fixed)。"></p>

### 日文文章

<p align="center"><img src="assets/compare-ja.png" width="100%" alt="日文文章修改前后对比。修改前：得分 78，14 处问题（emoji-heading、era-opener、inflated-significance、first-second-last、stock-phrase、seo-closer、helpful-closer）。修改后：得分 0，没有问题，直接写出三条评审规则，以及线上缺陷从每月 8 个降到 3 个。差异：score 78 -> 0 (14 findings fixed)。"></p>

### PR 描述

<p align="center"><img src="assets/compare-pr.png" width="100%" alt="PR 描述修改前后对比。修改前：得分 100，13 处问题（summary-section、restates-diff、filler-adjectives、em-dash、banned-words、hedging、key-changes、emoji-bullets、empty-section）。修改后：得分 0，没有问题，写明改动原因、回退行为和测试结果。差异：score 100 -> 0 (13 findings fixed)。"></p>

### 项目 README（英文）

<p align="center"><img src="assets/compare-readme-en.png" width="100%" alt="英文项目 README 修改前后对比。修改前：得分 100，11 处问题（emoji-heading、empty-phrase、banned-words、throat-clearing、puffery、em-dash、summary-ending）。修改后：得分 0，没有问题，直接说明缓存记录什么以及实测命中率。差异：score 100 -> 0 (11 findings fixed)。"></p>

### 项目 README（印尼文）

<p align="center"><img src="assets/compare-readme-id.png" width="100%" alt="印尼文项目 README 修改前后对比。修改前：得分 100，8 处问题（emoji-heading、di-era、binary-contrast、stock-words、puffery、em-dash、summary-ending、sycophancy）。修改后：得分 0，没有问题，直接说明缓存衡量什么以及命中率。差异：score 100 -> 0 (8 findings fixed)。"></p>

### Go 和 Terraform

[showcase/code/2](showcase/code/2) 是一个带聊天口吻、编号步骤和空 `if err != nil {}` 的 Go 函数；[showcase/code/3](showcase/code/3) 是一个描述只重复变量名的 Terraform 模块。两者的得分都从 100 降到 0。

</details>

## 检查内容

| 规则包 | 用途 | 规则数 |
| --- | --- | --- |
| `prose-en` | 英文文档、README、文章 | 20 |
| `prose-id` | 印尼文文章 | 17 |
| `prose-zh` | 中文文章，简体和繁体 | 11 |
| `prose-ja` | 日文博客文章和文档 | 14 |
| `commit` | Git 提交信息 | 13 |
| `pr` | Pull request 描述 | 10 |
| `code` | Go、Rust、PHP、JavaScript、TypeScript、shell 和 Terraform 里的注释和残留 | 19 |
| `ui` | HTML、JSX、TSX、Vue、Svelte 和 Astro 文件里的 CSS、Tailwind 类名和标记 | 18 |

规则包会自动选择：git 提交信息用 `commit`，界面文件（`.css`、`.scss`、`.html`、`.vue`、`.svelte`、`.astro`）用 `ui`，`.jsx` 和 `.tsx` 同时用 `code` 和 `ui`，每个规则包各出一份结果，其他源文件按扩展名用 `code`（`.go`、`.rs`、`.php`、`.js`、`.ts`、`.sh`、`.tf` 及其变体，或 shell 的 `#!` 行），其他文本按语言用 `prose-en`、`prose-id`、`prose-zh` 或 `prose-ja`。PR 描述没有 git 标题行，所以要加 `--pack pr`；从 stdin 传入源代码时加 `--lang`。完整规则列表见[规则](#规则)。

代码块、行内代码、网址、链接目标和 HTML 注释一律不检查，所以提到 `utilize` 的代码示例会原样保留。在源文件里，`code` 规则包读取注释，另有几条规则读取代码，用来找调试调用、空的 `catch` 块和打印文本里的 emoji。它的自动修复只删除横幅注释和结束标记注释，并替换注释里的破折号，程序行为不会改变。在 `.jsx` 和 `.tsx` 文件里它只报告、不修复，因为扫描器还读不了 JSX 文本。

## 命令

```sh
killslop check notes.md docs/*.md          # 列出问题，并给出 0 到 100 的得分
killslop check --max-score 10 docs/*.md    # 任一文件得分超过 10 时以 1 退出
killslop check --git HEAD                  # 检查最近一次提交信息
killslop check src/                        # src/ 下所有源文件和 Markdown 文件
killslop check --files-from changed.txt    # 从文件读路径，每行一个，path:3-7,12 指定行范围
killslop check --format github docs/       # GitHub 注释加 job 摘要
gh pr view 12 --json body -q .body | killslop check --pack pr -
killslop fix notes.md                      # 以 diff 形式打印安全修复
killslop fix --write notes.md              # 把修复写入文件
killslop diff before.md after.md           # diff 加得分变化
killslop rules --pack prose-zh             # 列出某个规则包的规则
killslop shot before.html after.html       # 截图、并排对比图和对比度检查
```

`shot` 接收两个 HTML 文件或网址，写出 `before.png`、`after.png` 和 `compare.png`（`--out dir`、`--width 1280`、`--full-page`），并把低于 WCAG AA 对比度的文字报告为 `info`。它需要 Playwright，但 Playwright 不是本包的依赖：`npm i -D playwright && npx playwright install chromium`。

<details>
<summary>退出码、JSON 输出和得分公式</summary>

- 退出码：干净时为 `0`；有 `error` 级别的问题（目前是破折号）或得分超过 `--max-score` 时为 `1`；用法错误、文件不存在、二进制文件或无效 UTF-8 时为 `2`。
- JSON：`--json`（或 `--format json`）输出 `{ path, pack, score, findings }` 对象的数组。每个对象还有 `older`，即 `--files-from` 行范围之外的问题数（没有范围时为 0）。每个文件的每个规则包各有一个对象，所以 `.tsx` 路径会出现两次，一次是 `code`，一次是 `ui`。
- 得分：`min(100, round(sum * 1000 / max(50, wordCount)))`，其中 `error = 10`、`warn = 4`、`info = 1`。50 词的下限让一条问题不会把一条短提交直接打满分。中文按 `Intl.Segmenter` 分词计数。`ui` 得分在没有 `ui.cluster` 时为 0，有时为 `min(100, 20 * D)`，D 是这个 cluster 里不同 `ui` 规则的数量，所以模板上的 `info` 提示不会抬高得分。
- 颜色：在终端里 `fix` 和 `diff` 会带颜色，设置 `NO_COLOR` 可关闭。

</details>

## 在 CI 中使用

这个 GitHub Action 用 `pr` 规则包检查 PR 描述，并按每个文件对应的规则包检查 pull request 新增的行。问题以注释形式显示在 "Files changed" 里，完整报告写在 job 摘要中。默认只报告，这一步照常通过。检出 head sha 能让行号与 PR 的 diff 一致。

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

| 输入 | 默认值 | 含义 |
| --- | --- | --- |
| `pr-body` | `true` | 用 `pr` 规则包检查 PR 描述。PR 作者是机器人时跳过。 |
| `files` | `changed` | `changed` 检查 PR 新增的行；`none` 不检查文件。 |
| `fail-on` | `none` | `none` 从不因问题失败。`error` 有任何 error 级别的问题时失败。`score` 在任一得分超过 `max-score` 或有 error 级别的问题时失败。 |
| `max-score` | `30` | 只在 `fail-on: score` 时使用。 |
| `comment` | `false` | 发布或更新一条带摘要的 PR 评论。 |
| `version` | （不设） | 要运行的 npm 版本。不设时使用 action 所在 ref 的 `package.json` 里的版本。 |
| `exclude` | （空） | 要跳过的路径 glob（`*`、`**`、`?`），每行一个。 |

只评判 PR 新增的行。改动文件里原有的问题只在摘要里显示一个数量，不计入 `fail-on`。diff 太大、GitHub 不返回内容的文件会被跳过，并在摘要里列出文件名。

`comment: true` 需要 `permissions: pull-requests: write`。来自 fork 的 pull request 只有只读 token：注释和摘要照常工作，评论会跳过并给出提示，这一步仍然通过。请使用 `pull_request` 事件，这个 action 从不需要 `pull_request_target`。

其他 CI 系统可以直接运行 CLI：

```yaml
- run: npx killslop-anything check --max-score 10 README.md docs/*.md
```

本仓库在自己的 pull request 上运行这个 action，每次推送还会对自己的 README、CHANGELOG 和技能文件运行同样的检查，并对自己的源代码运行 `code` 规则包，对自己的界面文件运行 `ui` 规则包。

## 提交钩子

```sh
killslop hook install           # 提交信息有 AI 腔时给出警告
killslop hook install --block   # 有 error 级别问题时拒绝提交
killslop hook uninstall
```

钩子遵循 `core.hooksPath`，没有安装 `killslop` 时改用 `npx --yes killslop-anything`。它不会覆盖别人写的钩子，除非你加 `--force`；这时旧钩子会保存为 `commit-msg.killslop-backup`，`hook uninstall` 会把它放回去。

## 智能体技能

CLI 负责找问题，你的编程智能体按每个规则包的改写指南负责重写。

- 支持技能的任意智能体：`npx skills add fajarhide/killslop-anything`。
- Claude Code：也可以把 [skill/killslop](skill/killslop/SKILL.md) 复制到 `~/.claude/skills/`。
- Codex、Cursor 等智能体：读取 [AGENTS.md](AGENTS.md)。

然后用平常的话提要求：

```text
清理 README.zh.md 里的 AI 腔，然后给我看 diff
整理我最近一次的提交信息，不要改写 git 历史
删掉 src/ 注释里的 AI 腔，代码保持不变
用 --pack pr 检查 PR #12 的描述，并改紧被标出的地方
```

智能体会运行 `check`，只重写被标出的片段（代码、网址和引文逐字保留），再次运行 `check` 直到没有 error，最后展示 diff 和得分变化。对于提交信息，它打印新的信息，修改提交（amend）留给你自己做。

## 工作原理

<p align="center"><img src="assets/how-it-works.svg" width="900" alt="killslop-anything 的工作流程。输入的文本或 git 提交信息经过四步：1 Mask 遮住代码块、行内代码、网址和 HTML 注释。2 Check 为输入选定规则包（.tsx 文件同时用 code 和 ui），按每 1000 词给出 0 到 100 的得分。3 Fix 应用安全的机械替换，或由你的智能体按规则包的改写指南只重写被标出的片段。输出统一格式的 diff 和得分变化。"></p>

1. 遮盖：代码、网址、链接目标和 HTML 注释在原位置被清空，所以行号和列号保持准确。
2. 选定规则包：`--pack` 优先；git 提交信息用 `commit`；界面文件用 `ui`；`.jsx` 和 `.tsx` 用 `code` 和 `ui`；其他源文件按扩展名用 `code`；其他文本由语言检测选 `prose-en`、`prose-id`、`prose-zh` 或 `prose-ja`。
3. 检查并打分：每条规则以 `error`、`warn` 或 `info` 报告精确的片段，文件按每 1000 词得到一个分数。
4. 修复或重写：`fix` 应用安全替换；措辞和结构交给你的智能体，再用 `diff` 确认分数下降。

## 规则

一共有 109 条不重复的规则：47 条来自第一个版本，19 条在 `code` 规则包，11 条在 `prose-zh`，14 条在 `prose-ja`，18 条在 `ui`。`commit` 借用了 `prose-en` 的三条共享规则，`pr` 就是去掉三条标题行规则的 `commit`。

<details>
<summary>全部 109 条规则，按规则包列出</summary>

#### `prose-zh`（11 条）

密度类规则只有在一个文件里至少命中 3 次、并且每 1000 词的命中数达到表中数值时才会报告。

| 规则 ID | 级别 | 自动修复 | 检查内容 |
| --- | --- | --- | --- |
| `prose.zh.assistant-leftover` | `warn` | 部分 | 留在正文里的聊天回复：`当然可以！`、`你说得对`、`作为一个AI模型`；自动修复会删掉结尾的 `希望这些内容对你有帮助` 一句 |
| `prose.zh.citation-artifact` | `warn` | 是 | 链接里的 `?utm_source=chatgpt.com`，以及从聊天机器人回答里粘贴过来的 `turn0search0` 引用标记 |
| `prose.zh.emoji-heading` | `warn` | 否 | Markdown 标题里的装饰性 emoji |
| `prose.zh.era-opener` | `info` | 否 | 段落开头的 `在当今这个数字化时代`、`在科技飞速发展的今天` |
| `prose.zh.first-second-last` | `info` | 否 | 同一段里的 `首先`、`其次`、`最后` 三段式 |
| `prose.zh.not-but` | `info` | 否 | `不是X，而是Y`、`不只是X，更是Y`、`与其说X，不如说Y`（密度 4） |
| `prose.zh.stock-phrase` | `info` | 否 | `值得注意的是`、`综上所述`、`总的来说`、`不难看出`（密度 4） |
| `prose.zh.inflated-significance` | `info` | 否 | `至关重要`、`具有重要意义`、`发挥关键作用`、`重塑`、`开启新篇章`（密度 1.5） |
| `prose.zh.connector-opener` | `info` | 否 | 至少 3 段、并且至少四成的段落以 `此外`、`然而`、`因此`、`与此同时` 开头 |
| `prose.zh.dash-density` | `info` | 否 | 把破折号当节奏习惯；连续的 U+2014 只算一次（密度 10.5） |
| `prose.zh.bold-label` | `info` | 否 | 以粗体标签加冒号开头的行，例如 `**更快的同步：**`（密度 4） |

`prose-zh` 没有 `error` 级别的破折号规则，因为双破折号是中文的标准标点。这些规则用干净语料调过阈值，还在等待母语审校。

#### `prose-ja`（14 条）

密度类规则要求一个文件里至少命中 3 次，并且每 1000 词至少 4 次，两个条件都要满足。日文的词用 `Intl.Segmenter` 计数。

| 规则 ID | 级别 | 自动修复 | 检查内容 |
| --- | --- | --- | --- |
| `prose.ja.assistant-leftover` | `warn` | 否 | 留在文中的聊天回复：行首的 `もちろんです！`、`素晴らしい質問ですね`、`AI言語モデルとして`、`私の知識は…時点` |
| `prose.ja.citation-artifact` | `warn` | 是 | 链接里的 `?utm_source=chatgpt.com`，以及从聊天机器人回答里粘贴来的 `turn0search0` 引用标记 |
| `prose.ja.emoji-heading` | `warn` | 否 | Markdown 标题里的装饰性 emoji |
| `prose.ja.helpful-closer` | `info` | 否 | 以 `参考になれば幸いです`、`お役に立てれば幸いです` 或 `ご不明な点があれば…` 结尾的段落 |
| `prose.ja.seo-closer` | `info` | 否 | 以 `いかがでしたか？` 开头的段落 |
| `prose.ja.era-opener` | `info` | 否 | 以 `現代社会において`、`近年…が注目を集めています` 开头的段落 |
| `prose.ja.first-second-last` | `info` | 否 | 同一段里的 `まず`、`次に`、`最後に` 套路 |
| `prose.ja.stock-phrase` | `info` | 否 | `と言えるでしょう`、`と言えます`、`重要なのは`、`注目すべきは`、`することが大切です`、`結論として`、`総じて`（密度） |
| `prose.ja.inflated-significance` | `info` | 否 | `重要な役割を果たす`、`欠かせない存在`、`大きな可能性を秘めている`、`不可欠です`（密度） |
| `prose.ja.not-but` | `info` | 否 | `単なるXではなくY`、`XではなくYこそ`、`というよりも`（密度） |
| `prose.ja.connector-opener` | `info` | 否 | 至少 3 段、且占全部段落 40% 以上的段落以 `さらに`、`加えて`、`一方で`、`そのため`、`結論として`、`総じて`、`また、` 开头 |
| `prose.ja.ending-repeat` | `info` | 否 | 同一段里连续 4 句或更多句的最后 5 个字符相同，例如 `しています。` |
| `prose.ja.dash-density` | `info` | 否 | 把破折号当节奏习惯；`――` 这样的一串只算一次（密度） |
| `prose.ja.bold-label` | `info` | 否 | 以粗体标签加冒号开头的行，例如 `**場所：**`（密度） |

`prose-ja` 没有 `error` 级别的破折号规则，因为 `――` 是日文的标准标点；`いかがでしたか` 只是 `info`，因为日文博客在 AI 出现之前就常这样写。这些规则用干净语料调过阈值，还在等待母语审校。

#### `prose-en`（20 条）

| 规则 ID | 级别 | 自动修复 | 检查内容 |
| --- | --- | --- | --- |
| `prose.en.em-dash` | `error` | 是 | 当作节奏拐杖的 em dash |
| `prose.en.en-dash` | `error` | 是 | 正文里的 en dash |
| `prose.en.banned-words` | `warn` | 部分 | AI 常用词（`delve`、`leverage`、`utilize`、`facilitate`、`robust`、`meticulous` 等） |
| `prose.en.binary-contrast` | `warn` | 否 | `not X, but Y` / `not just X, it's Y` 句式 |
| `prose.en.throat-clearing` | `warn` | 否 | `Here's the thing`、`Let me be clear`、`The truth is` |
| `prose.en.faux-insight` | `warn` | 否 | `what most people miss`、`nobody tells you` |
| `prose.en.empty-phrase` | `warn` | 否 | `it's worth noting`、`in today's landscape`、`let's dive in` |
| `prose.en.in-order-to` | `info` | 是 | 用 `in order to` 代替 `to` |
| `prose.en.superficial-ing` | `warn` | 否 | 句尾的 `, highlighting/underscoring/showcasing ...` |
| `prose.en.puffery` | `warn` | 否 | `stands as a testament`、`plays a crucial role`、`pivotal milestone` |
| `prose.en.weasel` | `info` | 否 | 没有出处的 `experts agree`、`studies show`、`research shows` |
| `prose.en.summary-ending` | `warn` | 否 | 以 `In conclusion`、`Overall,`、`In summary` 开头的结尾段 |
| `prose.en.colon-reveal` | `info` | 否 | `The key takeaway: ...` / `The real part: ...` |
| `prose.en.rhetorical-setup` | `warn` | 否 | `What if I told you`、`Think about it:`、`Let that sink in` |
| `prose.en.negative-listing` | `warn` | 否 | `Not a X. Not a Y.` 式的铺垫 |
| `prose.en.sycophancy` | `warn` | 否 | `Great question!`、`Certainly!`、`I hope this helps` |
| `prose.en.emoji-heading` | `warn` | 否 | Markdown 标题里的装饰性 emoji |
| `prose.en.bold-sprinkle` | `info` | 否 | 非列表段落里出现两处以上粗体 |
| `prose.en.fake-strong-verb` | `info` | 否 | 用 `serves as a` / `stands as a` 代替 `is` |
| `prose.en.transition-opener` | `info` | 否 | 句首的 `Additionally,`、`Furthermore,`、`Moreover,` |

#### `prose-id`（17 条）

| 规则 ID | 级别 | 自动修复 | 检查内容 |
| --- | --- | --- | --- |
| `prose.id.em-dash` | `error` | 是 | 印尼文正文里的 em dash |
| `prose.id.en-dash` | `error` | 是 | 印尼文正文里的 en dash |
| `prose.id.sycophancy` | `warn` | 否 | `Tentu saja!`、`Pertanyaan yang bagus`、`Semoga bermanfaat!`、`Semoga membantu ya` |
| `prose.id.mari-kita` | `warn` | 否 | `Mari kita selami/jelajahi/telusuri/kupas` |
| `prose.id.di-era` | `warn` | 否 | `di era digital/modern/saat ini`、`di dunia yang terus berkembang` |
| `prose.id.binary-contrast` | `info` | 否 | `bukan hanya X(,) melainkan Y` / `ini bukan soal X, melainkan Y` |
| `prose.id.empty-phrase` | `warn` | 否 | `perlu dicatat bahwa`、`penting untuk diingat`、`tidak dapat dipungkiri` |
| `prose.id.summary-ending` | `warn` | 否 | 以 `Pada akhirnya,`、`Kesimpulannya,`、`Singkatnya,` 开头的结尾段 |
| `prose.id.puffery` | `warn` | 否 | `memainkan peran penting`、`menjadi bukti nyata`、`tonggak penting` |
| `prose.id.stock-words` | `warn` | 否 | `krusial`、`esensial`、`holistik`、`transformatif`、`lanskap` |
| `prose.id.superficial-analysis` | `warn` | 否 | `Hal ini menunjukkan/mencerminkan/menegaskan bahwa` |
| `prose.id.weasel` | `info` | 否 | 附近没有年份的 `para ahli sepakat` 或 `studi menunjukkan` |
| `prose.id.transition-opener` | `info` | 否 | 句首的 `Selain itu,`、`Lebih lanjut,`、`Tidak hanya itu,`、`Tak hanya itu,`；段首的 `Dengan demikian,`、`Oleh karena itu,` |
| `prose.id.filler` | `info` | 否 | `dalam hal ini`、`terkait dengan hal tersebut`、`Adapun` |
| `prose.id.listicle-opener` | `info` | 否 | `Berikut adalah beberapa/daftar` |
| `prose.id.promo-words` | `info` | 否 | `menghadirkan`、`hadir untuk`、`kian`、`ekosistem`、`sinergi`、`optimal`、`memanfaatkan`、`mulus` |
| `prose.id.emoji-heading` | `warn` | 否 | Markdown 标题里的装饰性 emoji |

#### `commit`（13 条）和 `pr`（10 条）

| 规则 ID | 级别 | 用于 `pr` | 检查内容 |
| --- | --- | --- | --- |
| `prose.en.em-dash` | `error` | 是 | 提交信息或 PR 描述里的 em dash（可自动修复） |
| `prose.en.en-dash` | `error` | 是 | 提交信息或 PR 描述里的 en dash（可自动修复） |
| `prose.en.banned-words` | `warn` | 是 | AI 常用词（`utilize`、`leverage`、`robust` 等） |
| `commit.subject-length` | `warn` | 否 | 标题行超过 72 个字符 |
| `commit.subject-period` | `info` | 否 | 标题行以句点结尾 |
| `commit.generic-subject` | `warn` | 否 | 含糊的标题（`Update`、`fix bug`、`WIP`、`refactor`） |
| `commit.restates-diff` | `warn` | 是 | `This commit/PR adds/updates/introduces ...` |
| `commit.summary-section` | `warn` | 是 | `## Summary` 和 `## Changes` 同时出现，或出现 `In summary` |
| `commit.key-changes` | `warn` | 是 | `## Key Changes` / `Key improvements:` 标题 |
| `commit.emoji-bullets` | `warn` | 是 | 以模板 emoji 开头的列表项 |
| `commit.filler-adjectives` | `warn` | 是 | `comprehensive`、`seamless`、`seamlessly`、`enhanced` |
| `commit.hedging` | `info` | 是 | `should hopefully`、`might potentially`、`could possibly` |
| `commit.empty-section` | `warn` | 是 | 内容为空、`None`、`N/A` 或 `-` 的标题 |

#### `code`（19 条）

| 规则 ID | 级别 | 自动修复 | 检查内容 |
| --- | --- | --- | --- |
| `code.placeholder` | `error` | 否 | 没写出来的代码：`// ... rest of code`、`// existing code here`、`// your code here` |
| `code.todo-macro` | `warn` | 否 | 测试代码之外的 Rust `todo!()` |
| `code.assistant-signoff` | `warn` | 否 | 注释里的聊天回复：`Hope this helps`、`let me know if`、`as you can see` |
| `code.restating-comment` | `warn` | 否 | 重复下一行代码的注释，例如 `counter++` 上方的 `// increment counter` |
| `code.dash` | `warn` | 是 | 注释里的 em dash 或 en dash |
| `code.debug-leftover` | `warn` | 否 | `debugger`、`console.debug`、`console.log("here")`、`dbg!`、`var_dump`、`dd(`、`spew.Dump` |
| `code.emoji-output` | `warn` | 否 | 打印文本里的 emoji：`echo "✅ Done!"` |
| `code.tf-restating-description` | `warn` | 否 | Terraform 变量 `instance_type` 上的 `description = "The instance type"` |
| `code.change-narration` | `info` | 否 | 讲述改动过程：`// Added retry to handle timeout`、`// Updated as requested` |
| `code.assistant-voice` | `info` | 否 | `Let's`、`Note that`、`This function is responsible for`、`robust`、`seamless`、`leverage` |
| `code.swallowed-error` | `info` | 否 | 内部没有注释的空 `catch (e) {}`、`Err(_) => {}`、`if err != nil {}` |
| `code.debug-output` | `info` | 否 | 可能是调试用的输出：单独的 `console.log`、Go 的 `fmt.Print*("DEBUG`、`set -x` |
| `code.banner` | `info` | 是 | 分隔横幅：`// ===== Helpers =====` |
| `code.end-marker` | `info` | 是 | `// end if`、`} // end for` |
| `code.empty-label` | `info` | 否 | `// Main logic`、`# Helper functions`、`// Variables` |
| `code.step-narration` | `info` | 否 | `// Step 1: ...`、`// Step 2: ...` |
| `code.vague-todo` | `info` | 否 | `// TODO: improve this`、`# FIXME later` |
| `code.emoji-comment` | `info` | 否 | 注释里的 emoji |
| `code.ts-escape-hatch` | `info` | 否 | `@ts-ignore`、`@ts-nocheck`、`as any` |

`change-narration`、`assistant-voice` 和 `swallowed-error` 是 `info` 级别，因为认真写的人类代码也会用同样的写法（比如 `Note that`、故意留空的 `catch`）。它们会出现在报告里，但单独出现时不会让构建失败。

#### `ui`（18 条规则）

单个样式都是 `info`，因为 Bootstrap、Flowbite、shadcn/ui 这类模板原样使用时也会带上其中几种。唯一的 `warn` 是 `ui.cluster`：一个文件里至少有 4 条不同的 `ui` 规则命中，并且其中有一条强规则（紫色渐变、渐变文字、无偏移的发光阴影、米色配赤陶色、中点分隔的元信息、带空格破折号的标签）。`ui` 规则都没有自动修复。

| 规则 ID | 级别 | 检查内容 |
| --- | --- | --- |
| `ui.cluster` | `warn` | 一个文件里有 4 种以上不同的 `ui` 样式，至少一种是强规则 |
| `ui.purple-gradient` | `info` | 从紫色、紫罗兰或靛蓝到粉、蓝或青的渐变（`from-purple-600 to-pink-500`、`linear-gradient`） |
| `ui.gradient-text` | `info` | 裁切成渐变的文字（`bg-clip-text text-transparent`） |
| `ui.glow-shadow` | `info` | 没有偏移的饱和色阴影，或 `shadow-purple-500/50` 这类彩色阴影类名 |
| `ui.cream-terracotta` | `info` | 米色背景配赤陶色或陶土色点缀 |
| `ui.middle-dot-meta` | `info` | 三项以上用带空格的中点连起来 |
| `ui.spaced-dash-label` | `info` | 大写标签后面跟带空格的长破折号或短破折号 |
| `ui.emoji-icons` | `info` | 把 emoji 当作标题、列表项、导航链接或按钮的图标 |
| `ui.placeholder-people` | `info` | story、fixture 和测试以外的 `John Doe`、`Jane Doe`、`+1 (555)` |
| `ui.glass-stack` | `info` | 一个文件里有三块以上模糊半透明面板 |
| `ui.eyebrow-caps` | `info` | 标题正上方的小号大写加字距标签 |
| `ui.hero-pill` | `info` | `h1` 正上方带边框的圆角胶囊 |
| `ui.arrow-buttons` | `info` | 三个以上以箭头结尾的按钮或链接 |
| `ui.icon-card-grid` | `info` | 3 或 6 张类名相同、各带一个图标的卡片网格 |
| `ui.uniform-card-kit` | `info` | 三张以上相邻卡片使用同样的大圆角和阴影 |
| `ui.stat-banner` | `info` | 一排 3 或 4 个大数字配短标签（`99.9%`、`10K+`） |
| `ui.fake-terminal` | `info` | 模仿窗口边框的红黄绿三个圆点 |
| `ui.sparkle-icons` | `info` | 三个以上 `Sparkles`、`Zap`、`Rocket`、`Bot`、`Wand2` 当作功能图标 |

</details>

## 准确性

误报好文字比漏掉一处 AI 腔更糟，所以规则和真实文字冲突时，收窄的是规则。测试套件保证这一点：

| 检查 | 覆盖范围 | 标准 |
| --- | --- | --- |
| 规则样例 | 109 条规则，427 个样例文件（`58` 英文、`52` 印尼文、`53` 中文、`62` 日文、`25` commit、`110` 代码、`67` 界面） | 每条规则都要标出它的 `flag*` 样例，并放过 `clean*` 近似样例 |
| 干净语料 | 40 篇人类写的文字（`10` 英文、`10` 印尼文、`20` 条提交），51 篇中文（`23` 篇政府公文、`20` 篇技术文档、`8` 篇文学作品），35 篇日文（`27` 篇文档和维基百科条目、`8` 篇随笔和法律），以及来自 15 个开源项目的 74 个源文件，全部早于 2022 年 | 没有 `error` 或 `warn`；中文和日文语料任何级别的问题都没有 |
| 界面语料 | 来自 7 个项目的 43 个人工编写的界面文件，全部早于 2021-06-29，以及 27 个原样模板文件（Bootstrap、Start Bootstrap、Flowbite、Tailwind Labs、shadcn/ui） | `ui` 没有 `warn` 或 `error`，ui 得分为 0；允许有 `info` 并计数 |
| 示例 | 15 组前后对比 | 每个修改后版本得分更低，并且没有 `error` |

发布 0.2.0 之前，`code` 规则包还在 21 个大型开源项目的 27540 个文件上跑过（每种语言三个项目，都取 2022 年以前的标签），七种语言都没有 `error`。

## 常见问题

- 它能帮文字通过 AI 检测器吗？不能，以后也不会。规则标出的是让文字变空泛的习惯，读者可以逐行核对。它不猜作者是谁。
- 它会把我的文字发到别处吗？不会。`check`、`fix`、`diff` 和钩子都在本地离线运行。
- `fix` 会动我的代码块或网址吗？不会。它们在任何规则或修复运行之前就被遮住了。
- `fix` 会改我的源代码吗？不会。在源文件里它只删除横幅和结束标记注释、替换注释里的破折号，在 `.jsx` 和 `.tsx` 文件里什么都不改。其余的交给你的智能体按改写指南处理。
- 为什么 `--pack commit` 标出了我 PR 描述的第一行？`commit` 把第 1 行当作 git 标题行。PR 描述请用 `--pack pr`。
- 短草稿的语言猜错了怎么办？加 `--pack prose-en`、`--pack prose-id`、`--pack prose-zh` 或 `--pack prose-ja`。混合语言的草稿只跑一个文章规则包，不会同时跑两个。
- `ui` 规则包会让我的 Bootstrap 或 shadcn/ui 页面构建失败吗？不会。原样使用的模板最多只有 `info` 提示，ui 得分为 0。只有叠了很多样式的文件才会得到 `ui.cluster` 警告。
- 怎么更新？`npx killslop-anything@latest check ...` 或 `npm update -g killslop-anything`。

## 路线图

名字里的 anything 指十个领域。第一个版本覆盖前三个，0.2.0 加入代码，0.3.0 加入中文文章，0.4.0 加入 GitHub Action，0.5.0 加入日文文章，0.6.0 加入网页界面，其余按以下顺序规划：

| 领域 | 状态 |
| --- | --- |
| 英文文章、印尼文文章、提交信息和 PR 描述 | 第一个版本，现已可用 |
| 代码 | 第二个版本，0.2.0 现已可用 |
| 中文文章（`prose-zh`） | 0.3.0 现已可用；规则等待母语审校 |
| GitHub Action | 0.4.0 现已可用 |
| 日文文章（`prose-ja`） | 0.5.0 现已可用；规则等待母语审校 |
| 网页界面（`ui`） | 0.6.0 现已可用 |
| 文档和图表 | 第三个版本 |
| 模型排行榜和网页演示 | 第四个版本 |
| 浏览器扩展、动效和视频 | 第五个版本 |

每个版本加入什么，以及其他领域为什么还没推出，见 [ROADMAP.md](ROADMAP.md)。

## 类似项目

[kill-ai-slop](https://github.com/yetone/kill-ai-slop) 和 [unslop-anything](https://github.com/erkamyaman/unslop-anything) 关注 UI 和产品文案，[stop-slop](https://github.com/hardikpandya/stop-slop) 和 [no-ai-slop](https://github.com/petergyang/no-ai-slop) 这类技能是给智能体遵循的提示词。killslop-anything 是一个 CLI，有经过测试的确定性规则、得分和前后对比，计划覆盖十个领域，从第一个版本起就有印尼文、提交信息和 PR 描述的规则包。

## 致谢

规则的思路来自下面这些项目，这里的规则都是从头写的。

- [no-ai-slop](https://github.com/petergyang/no-ai-slop)（MIT）：词表和大部分英文模式
- [stop-slop](https://github.com/hardikpandya/stop-slop)（MIT）
- [impeccable](https://github.com/pbakaus/impeccable)（Apache-2.0）
- [hallmark](https://github.com/Nutlope/hallmark)（MIT）
- [anti-slop by miqdadbadjuber](https://github.com/miqdadbadjuber/anti-slop)（MIT）
- [unprompted](https://github.com/mocasus/unprompted)（MIT）
- [unslop-anything](https://github.com/erkamyaman/unslop-anything)（MIT）
- [anti-slop by dmmulroy](https://github.com/dmmulroy/anti-slop)（MIT）
- [humanizer-indonesia](https://github.com/adhiprib/humanizer-indonesia)（MIT）：不帮人绕过检测器的立场
- [desloppify](https://github.com/peteromallet/desloppify)（自定义许可）：只借鉴了 `code` 规则包的思路，没有复制代码或短语表
- [Wikipedia:AI生成文的特徵](https://zh.wikipedia.org/wiki/Wikipedia:AI生成文的特徵)（CC BY-SA）：只借鉴了 `prose-zh` 的思路
- [humanizer-zh by ninggui](https://github.com/ninggui/humanizer-zh) 和 [humanizer-zh by deedeekong07-alt](https://github.com/deedeekong07-alt/humanizer-zh)（MIT）：只借鉴了 `prose-zh` 的思路
- [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing)（CC BY-SA）：只借鉴了 `prose-ja` 里聊天残留和引用残留的思路

## 许可

MIT：[LICENSE](LICENSE)
