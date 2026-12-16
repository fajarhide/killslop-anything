// Renders the README and social images in assets/ from the showcase files and real check output.
//
//   bun run build
//   CHROME=/path/to/chrome-headless-shell FONT_DIR=/path/to/fonts bun scripts/render-assets.ts
//   CHROME=... FONT_DIR=... bun scripts/render-assets.ts showcase/code/1
//
// With no arguments it renders every image the READMEs use plus the social set. With showcase
// directories as arguments it renders only those compare images. Any showcase/<pack>/<n>/ with one
// before.* and one after.* file works: the directory name is passed as --pack, prose packs render in
// Inter and every other pack (commit, pr, source code) in JetBrains Mono with line breaks kept.
// Unnamed directories are written to assets/compare-<pack>-<n>.png.
//
// FONT_DIR must hold Inter.ttf (the variable font) and JetBrainsMono.ttf from github.com/google/fonts.
// Chinese samples also need NotoSansSC.ttf (ofl/notosanssc, the variable font) there as the CJK fallback,
// and Japanese samples NotoSansJP.ttf (ofl/notosansjp, the variable font).
// The fonts are only used for rendering and are not committed.
//
// A showcase/ui/<n>/ pair is drawn as two screenshots: each .tsx default export is rendered to HTML
// with React, styled with Tailwind v3 and shot with `killslop shot`. That path needs react, react-dom,
// lucide-react, tailwindcss@3 and playwright installed with `npm i --no-save` in the checkout; none
// of them is a dependency of the package.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "..");
const CHROME = process.env.CHROME;
const FONT_DIR = process.env.FONT_DIR;
if (!CHROME || !FONT_DIR) {
  console.error("set CHROME (headless Chromium binary) and FONT_DIR (Inter.ttf, JetBrainsMono.ttf)");
  process.exit(2);
}

// Images the READMEs link to, keyed by showcase directory.
const NAMED: Record<string, { out: string; title: string }> = {
  "prose-en/2": { out: "compare-prose.png", title: "English prose, before and after" },
  "commit/1": { out: "compare-commit.png", title: "Commit message, before and after" },
  "prose-id/1": { out: "compare-prose-id.png", title: "Indonesian prose, before and after" },
  "pr/1": { out: "compare-pr.png", title: "PR body, before and after" },
  "prose-en/1": { out: "compare-readme-en.png", title: "Project README (English), before and after" },
  "prose-id/2": { out: "compare-readme-id.png", title: "Project README (Indonesian), before and after" },
  "code/1": { out: "compare-code.png", title: "Source code comments, before and after" },
  "prose-zh/1": { out: "compare-zh.png", title: "Chinese prose, before and after" },
  "prose-ja/1": { out: "compare-ja.png", title: "Japanese prose, before and after" },
  "ui/1": { out: "compare-ui.png", title: "Web UI, before and after" },
};
const PACK_TITLE: Record<string, string> = {
  "prose-en": "English prose",
  "prose-id": "Indonesian prose",
  "prose-zh": "Chinese prose",
  "prose-ja": "Japanese prose",
  commit: "Commit message",
  pr: "PR body",
  code: "Source code",
  ui: "Web UI",
};
const POSTER_SAMPLE = "prose-en/2";

type Finding = { ruleId: string; message: string; match: string; location: { offset: number; endOffset: number } };
type Result = { path: string; pack: string; score: number; findings: Finding[] };
type Sample = {
  key: string;
  pack: string;
  before: { path: string; text: string; result: Result };
  after: { path: string; text: string; result: Result };
  diffLine: string;
};

const tmp = mkdtempSync(join(tmpdir(), "ks-render-"));
const css = readFileSync(join(ROOT, "scripts/assets/theme.css"), "utf8");
const fontCss = `
@font-face { font-family: "Inter"; src: url("file://${FONT_DIR}/Inter.ttf"); font-weight: 100 900; }
@font-face { font-family: "JetBrains Mono"; src: url("file://${FONT_DIR}/JetBrainsMono.ttf"); font-weight: 100 800; }
@font-face { font-family: "Noto Sans SC"; src: url("file://${FONT_DIR}/NotoSansSC.ttf"); font-weight: 100 900; }
@font-face { font-family: "Noto Sans JP"; src: url("file://${FONT_DIR}/NotoSansJP.ttf"); font-weight: 100 900; }`;
const asset = (name: string) => `file://${join(ROOT, "assets", name)}`;

function run(args: string[]): string {
  const r = spawnSync("node", [join(ROOT, "dist/cli.js"), ...args], { cwd: ROOT, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
  if (r.status === 2 || r.error) throw new Error(`killslop ${args.join(" ")}: ${r.stderr || r.error}`);
  return r.stdout;
}

function check(path: string, pack: string): Result {
  const [result] = JSON.parse(run(["check", "--json", "--pack", pack, path])) as Result[];
  return result;
}

function loadSample(key: string): Sample {
  const dir = join(ROOT, "showcase", key);
  const files = readdirSync(dir);
  const pick = (stem: string) => {
    const hits = files.filter((f) => f.startsWith(`${stem}.`));
    if (hits.length !== 1) throw new Error(`showcase/${key}: expected one ${stem}.* file, found ${hits.length}`);
    return `showcase/${key}/${hits[0]}`;
  };
  const pack = key.split("/")[0];
  const side = (path: string) => ({ path, text: readFileSync(join(ROOT, path), "utf8"), result: check(path, pack) });
  const before = side(pick("before"));
  const after = side(pick("after"));
  const diffLine = run(["diff", "--pack", pack, before.path, after.path]).trim().split("\n").pop()!;
  return { key, pack, before, after, diffLine };
}

const byPosition = (fs: Finding[]) =>
  [...fs].sort((a, b) => a.location.offset - b.location.offset || a.location.endOffset - b.location.endOffset);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Marks exactly the reported spans and puts a numbered badge where each finding ends.
function markText(text: string, findings: Finding[], headings: boolean): string {
  const fs = byPosition(findings);
  for (const f of fs) {
    const got = text.slice(f.location.offset, f.location.endOffset);
    if (got !== f.match) throw new Error(`${f.ruleId}: span "${got}" does not match "${f.match}"`);
  }
  // Trailing newlines are not drawn, so a span that ends with one is clipped to the last character.
  const body = text.replace(/\n+$/, "");
  const end = (f: Finding) => Math.min(f.location.endOffset, body.length);
  const cuts = new Set<number>([0, body.length]);
  for (const f of fs) cuts.add(f.location.offset).add(end(f));
  for (let i = body.indexOf("\n"); i !== -1; i = body.indexOf("\n", i + 1)) cuts.add(i).add(i + 1);
  const points = [...cuts].sort((a, b) => a - b);
  let html = "";
  let lineOpen = false;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b] = [points[i], points[i + 1]];
    const seg = body.slice(a, b);
    if (seg === "\n") {
      if (lineOpen) html += "</span>";
      lineOpen = false;
      html += "\n";
      continue;
    }
    if (headings && !lineOpen && (a === 0 || body[a - 1] === "\n") && /^#{1,6} /.test(body.slice(a))) {
      html += '<span class="h">';
      lineOpen = true;
    }
    const covered = fs.some((f) => f.location.offset <= a && end(f) >= b);
    html += covered ? `<span class="slop">${esc(seg)}</span>` : esc(seg);
    fs.forEach((f, n) => {
      if (end(f) === b) html += `<span class="n">${n + 1}</span>`;
    });
  }
  if (lineOpen) html += "</span>";
  return html;
}

function legend(findings: Finding[]): string {
  const fs = byPosition(findings);
  const groups = new Map<string, { message: string; nums: number[] }>();
  fs.forEach((f, i) => {
    const g = groups.get(f.ruleId) ?? { message: f.message, nums: [] };
    g.nums.push(i + 1);
    groups.set(f.ruleId, g);
  });
  return [...groups]
    .map(([rule, g]) => {
      const nums = g.nums.map((n) => `<span class="n">${n}</span>`).join("");
      return `<div class="row"><span class="nums">${nums}</span><code title="${esc(g.message)}">${esc(rule.replace(/^[^.]+\.(en\.|id\.|zh\.|ja\.)?/, ""))}</code></div>`;
    })
    .join("");
}

// UI findings come in dozens, so each rule shows its count instead of a badge per finding.
function countLegend(findings: Finding[]): string {
  const counts = new Map<string, number>();
  for (const f of byPosition(findings)) counts.set(f.ruleId, (counts.get(f.ruleId) ?? 0) + 1);
  // The cluster is the one warn, so it leads.
  return [...counts]
    .sort(([a], [b]) => Number(b === "ui.cluster") - Number(a === "ui.cluster"))
    .map(([rule, n]) => `<div class="row"><span class="nums"><span class="n">${n}</span></span><code>${esc(rule.replace(/^ui\./, ""))}</code></div>`)
    .join("");
}

// The PNG size goes into the tag so the page height is right before the image loads.
function shotImg(png: string): string {
  const buf = readFileSync(png);
  return `<img src="file://${png}" width="${buf.readUInt32BE(16)}" height="${buf.readUInt32BE(20)}" style="display:block;width:100%;height:auto" alt="">`;
}

const plural = (n: number) => `${n} finding${n === 1 ? "" : "s"}`;

// shots holds the before and after screenshots for a ui sample, which replace the marked text.
function compareHtml(s: Sample, title: string, shots?: { before: string; after: string }): string {
  const prose = s.pack.startsWith("prose-");
  const bodyClass = prose ? "sans" : "code";
  const { before, after } = s;
  const doc = (side: typeof before, good: boolean) => `
    <div class="doc">
      <div class="docbar"><span class="dots"><i></i><i></i><i></i></span><span class="path">${esc(side.path)}</span>
        <span class="count ${good ? "good" : "bad"}">${plural(side.result.findings.length)}</span></div>
      ${shots ? shotImg(good ? shots.after : shots.before) : `<div class="body ${bodyClass}">${markText(side.text, side.result.findings, prose)}</div>`}
    </div>`;
  return `
<div class="canvas bg" id="root" style="width:100%">
  <div class="head"><img src="${asset("logo.svg")}" alt="">
    <div><div class="eyebrow">killslop-anything · <b>${esc(s.pack)}</b></div><h1>${esc(title)}</h1></div></div>
  <div class="grid">
    <div class="card">
      <div class="top"><span class="stamp bad">BEFORE · SCORE ${before.result.score}</span>
      ${doc(before, false)}</div>
      <div class="cmd">$ killslop check --pack ${esc(s.pack)} ${esc(before.path)}</div>
      <div class="legend">${(shots ? countLegend : legend)(before.result.findings)}</div>
    </div>
    <div class="card">
      <div class="top"><span class="stamp good">AFTER · SCORE ${after.result.score}</span>
      ${doc(after, true)}</div>
      <div class="cmd">$ killslop diff --pack ${esc(s.pack)} ${esc(basename(before.path))} ${esc(basename(after.path))}</div>
      <div class="result">
        <div class="big"><s>${before.result.score}</s> -&gt; ${after.result.score}</div>
        <p><span class="mono lime">${esc(s.diffLine)}</span></p>
      </div>
    </div>
  </div>
  <div class="foot"><span>showcase/${esc(s.key)} · --pack ${esc(s.pack)}</span><span>fajarhide/killslop-anything</span></div>
</div>`;
}

function page(body: string, width: number, lang = "en"): string {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${fontCss}${css} body{width:${width}px}</style></head><body>${body}
<script>document.fonts.ready.then(() => { document.body.dataset.h = Math.ceil(document.getElementById("root").getBoundingClientRect().height); });</script></body></html>`;
}

function chrome(args: string[]): string {
  const r = spawnSync(CHROME!, ["--no-sandbox", "--hide-scrollbars", "--allow-file-access-from-files", "--virtual-time-budget=8000", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`chrome failed: ${r.stderr}`);
  return r.stdout;
}

// Renders html to assets/<out>; height is measured first unless given.
function shoot(out: string, html: string, width: number, height: number | undefined, scale: number) {
  const file = join(tmp, out.replace(/\//g, "_") + ".html");
  writeFileSync(file, html);
  const url = `file://${file}`;
  mkdirSync(join(ROOT, "assets", out, ".."), { recursive: true });
  if (height === undefined) {
    const m = chrome([`--window-size=${width},4000`, "--dump-dom", url]).match(/data-h="(\d+)"/);
    if (!m) throw new Error(`${out}: could not measure the page height`);
    height = Number(m[1]);
  }
  chrome([`--window-size=${width},${height}`, `--force-device-scale-factor=${scale}`, `--screenshot=${join(ROOT, "assets", out)}`, url]);
  console.log(`assets/${out}  ${width * scale}x${height * scale}`);
}

// Renders the before and after .tsx of a ui sample to HTML and shoots both with `killslop shot`.
async function uiShots(s: Sample): Promise<{ before: string; after: string }> {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const dir = join(tmp, s.key.replace("/", "-"));
  mkdirSync(dir);
  const bodies: Record<string, string> = {};
  for (const side of ["before", "after"] as const) {
    const mod = await import(join(ROOT, s[side].path));
    bodies[side] = renderToStaticMarkup(createElement(mod.default));
    writeFileSync(join(dir, `${side}.body.html`), bodies[side]);
  }
  // The sans and serif stacks stand in for the fonts a real project would load.
  const config = `module.exports = { content: [${JSON.stringify(join(dir, "*.body.html"))}], theme: { extend: { fontFamily: { sans: ["Inter", "sans-serif"], serif: ["Charter", "Bitstream Charter", "Georgia", "serif"] } } } };`;
  writeFileSync(join(dir, "tailwind.config.cjs"), config);
  writeFileSync(join(dir, "in.css"), "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n");
  const tw = spawnSync(join(ROOT, "node_modules/.bin/tailwindcss"), ["-c", join(dir, "tailwind.config.cjs"), "-i", join(dir, "in.css"), "-o", join(dir, "tw.css")], { encoding: "utf8" });
  if (tw.status !== 0) throw new Error(`tailwindcss failed: ${tw.stderr || tw.error}`);
  const shots = { before: join(dir, "before.png"), after: join(dir, "after.png") };
  const shootBoth = (minHeight: number) => {
    // The page's root element grows to minHeight, so its own background fills the extra space.
    const style = `${fontCss}${readFileSync(join(dir, "tw.css"), "utf8")} body > * { min-height: ${minHeight}px !important; }`;
    for (const side of ["before", "after"] as const)
      writeFileSync(join(dir, `${side}.html`), `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${style}</style></head><body>${bodies[side]}</body></html>`);
    run(["shot", join(dir, "before.html"), join(dir, "after.html"), "--out", dir, "--width", "1280", "--full-page"]);
    return [shots.before, shots.after].map((f) => readFileSync(f).readUInt32BE(20));
  };
  // A second pass gives both pages the taller height, so the two panels in the compare image match.
  const heights = shootBoth(0);
  if (heights[0] !== heights[1]) shootBoth(Math.max(...heights));
  return shots;
}

async function renderCompare(key: string) {
  const s = loadSample(key);
  const named = NAMED[key];
  const title = named?.title ?? `${PACK_TITLE[s.pack] ?? s.pack}, before and after`;
  const out = named?.out ?? `compare-${key.replace("/", "-")}.png`;
  if (s.pack === "ui") {
    shoot(out, page(compareHtml(s, title, await uiShots(s)), 1200), 1200, undefined, 2);
    return;
  }
  // Mono cards widen so lines up to about 75 columns keep their breaks (12.5px JetBrains Mono is 7.5px a column).
  const cols = Math.max(...[s.before.text, s.after.text].flatMap((t) => t.split("\n").map((l) => l.replace(/\t/g, "    ").length)));
  const width = s.pack.startsWith("prose-") ? 1200 : Math.min(1400, Math.max(1200, Math.ceil(2 * (cols * 7.5 + 96) + 110)));
  shoot(out, page(compareHtml(s, title), width, s.pack === "prose-zh" ? "zh" : "en"), width, undefined, 2);
}

function ruleCount(): number {
  // Packs share rules (commit borrows prose-en rules, pr reuses commit rules), so count unique ids.
  return new Set(run(["rules"]).split("\n").filter((l) => l.includes("\t")).map((l) => l.split("\t")[0])).size;
}

function posterHtml(s: Sample, rules: number): string {
  const { before, after } = s;
  return `
<div id="root" class="bg" style="width:1280px;height:640px;display:flex;align-items:center;gap:56px;padding:0 56px 0 52px">
  <div style="width:600px;flex:none;display:flex;flex-direction:column;gap:14px">
    <div class="mini" style="padding:22px 24px">
      <div class="top"><span class="stamp bad">BEFORE · SCORE ${before.result.score}</span>
        <span class="mono" style="font-size:12px;color:#8b98ab">${plural(before.result.findings.length)}</span></div>
      <div class="body sans" style="padding:0;font-size:15.5px">${markText(before.text, before.result.findings, true)}</div>
    </div>
    <div class="mono" style="font-size:13px;color:#8b98ab;padding-left:14px"><span class="lime">↓</span> killslop check + agent rewrite + diff</div>
    <div class="mini" style="padding:22px 24px">
      <div class="top"><span class="stamp good">AFTER · SCORE ${after.result.score}</span>
        <span class="mono lime" style="font-size:12px;font-weight:700">${plural(before.result.findings.length - after.result.findings.length)} fixed</span></div>
      <div class="body sans" style="padding:0;font-size:15.5px">${esc(after.text.trim())}</div>
    </div>
  </div>
  <div style="flex:1;display:flex;flex-direction:column;gap:22px">
    <img src="${asset("wordmark-dark.svg")}" style="height:40px;align-self:flex-start" alt="">
    <div class="eyebrow">Offline · deterministic · <b>zero model calls</b></div>
    <div style="font-size:52px;font-weight:800;line-height:1.04;letter-spacing:-0.035em">Find AI slop, fix it, <span class="lime">show the diff.</span></div>
    <div style="display:grid;gap:10px">
      <div class="check"><span><b>${rules} rules</b> for English, Indonesian, Chinese and Japanese prose, commits, PRs, code and web UI</span></div>
      <div class="check"><span><b>Skips</b> fenced code, inline code and URLs in prose</span></div>
      <div class="check"><span><b>Proves</b> the fix with a before and after diff and score</span></div>
    </div>
    <span class="pill" style="align-self:flex-start;font-size:19px;padding:14px 22px">npx killslop-anything check README.md</span>
  </div>
</div>`;
}

function socialHtml(s: Sample): string {
  const f = byPosition(s.before.result.findings)[1] ?? s.before.result.findings[0];
  return `
<div id="root" class="bg" style="width:1280px;height:640px;position:relative;overflow:hidden;padding:84px 88px">
  <img src="${asset("logo.svg")}" style="position:absolute;right:-70px;top:120px;width:470px;transform:rotate(9deg);filter:drop-shadow(0 30px 80px rgba(182,255,59,0.25))" alt="">
  <img src="${asset("wordmark-dark.svg")}" style="height:76px" alt="">
  <div style="margin-top:44px;width:760px;font-size:56px;font-weight:800;line-height:1.08;letter-spacing:-0.035em">Find AI slop. Fix it. <span class="lime">Prove it with a before and after.</span></div>
  <div style="margin-top:46px;display:flex;align-items:center;gap:16px;font-size:24px">
    <span class="mini" style="padding:12px 18px"><span class="slop">${esc(f.match)}</span></span>
    <span class="mono" style="color:#8b98ab">score</span>
    <span class="mono" style="color:#ff5d73;font-weight:700;text-decoration:line-through">${s.before.result.score}</span>
    <span class="mono" style="color:#8b98ab">-&gt;</span>
    <span class="mono lime" style="font-weight:700">${s.after.result.score}</span>
  </div>
</div>`;
}

function bannerHtml(s: Sample): string {
  return `
<div id="root" class="bg" style="width:1500px;height:500px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;padding-left:120px">
  <img src="${asset("wordmark-dark.svg")}" style="height:84px" alt="">
  <div style="font-size:34px;font-weight:700;letter-spacing:-0.02em;color:#f5f7fa">Find AI slop. Fix it. <span class="lime">Prove it with a before and after.</span></div>
  <div class="mono" style="font-size:18px;color:#8b98ab">npx killslop-anything check README.md <span style="margin-left:18px">score <s style="color:#ff5d73">${s.before.result.score}</s> -&gt; <b class="lime">${s.after.result.score}</b></span></div>
</div>`;
}

function avatarHtml(): string {
  const svg = readFileSync(join(ROOT, "assets/logo.svg"), "utf8").replace(/<title>.*?<\/title>/, "").replace(/<rect[^>]*\/>/, "");
  return `<div id="root" style="width:1024px;height:1024px;background:#b6ff3b;display:flex;align-items:center;justify-content:center">
  <div style="width:1024px;height:1024px">${svg.replace('viewBox="0 0 100 100"', 'viewBox="6 11 88 88" width="1024" height="1024"')}</div></div>`;
}

try {
  const args = process.argv.slice(2).map((a) => a.replace(/^showcase\//, "").replace(/\/$/, ""));
  for (const key of args.length ? args : Object.keys(NAMED)) await renderCompare(key);
  if (!args.length) {
    const s = loadSample(POSTER_SAMPLE);
    shoot("poster.png", page(posterHtml(s, ruleCount()), 1280), 1280, 640, 2);
    shoot("social/social-preview.png", page(socialHtml(s), 1280), 1280, 640, 1);
    shoot("social/banner.png", page(bannerHtml(s), 1500), 1500, 500, 1);
    shoot("social/avatar.png", page(avatarHtml(), 1024), 1024, 1024, 1);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
