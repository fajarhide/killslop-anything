import { finding } from "../../core/rule";
import type { Finding, Rule, TextInput } from "../../core/types";
import { hue, oklabDistance, parseColor, type Oklab } from "./color";
import { CREAM, GRADIENT_FROM_HUES, GRADIENT_FROM_NAMES, GRADIENT_TO_HUES, GRADIENT_TO_NAMES, PLACEHOLDER_PEOPLE, TERRACOTTA, type HueBand } from "./data";
import { uiRule } from "./rule";
import { baseClass, type UiDecl, type UiEl } from "./scan";

// Below this Oklab chroma a colour reads as grey and its hue is noise (Tailwind slate-500 is 0.04, indigo-300 0.10).
const MIN_CHROMA = 0.08;
// Two stops closer than this in hue are one colour in two shades (indigo-600 to blue-700 is 13 degrees apart).
const MIN_HUE_GAP = 10;

const chroma = (c: Oklab) => Math.hypot(c.a, c.b);
const inBand = (h: number, bands: HueBand[]) => bands.some(([lo, hi]) => (lo <= hi ? h >= lo && h <= hi : h >= lo || h <= hi));
const hueGap = (x: number, y: number) => {
  const d = Math.abs(x - y) % 360;
  return Math.min(d, 360 - d);
};

const COLOR_TOKEN = /#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^()]*\)|[a-z]+/gi;
const colorsIn = (value: string): Oklab[] => [...value.matchAll(COLOR_TOKEN)].flatMap((m) => parseColor(m[0]) ?? []);

/** Classes of an element with their source spans, Tailwind variants stripped for matching. */
const classList = (el: UiEl) => el.classes.map((c, k) => ({ base: baseClass(c), span: el.classOffsets[k]! }));

// Where `needle` sits in the source at or after `from`, searching a bounded window so a miss stays cheap.
function locate(input: TextInput, needle: string, from: number, window: number, fold = false): [number, number] {
  const slice = input.text.slice(from, from + window + needle.length);
  const at = (fold ? slice.toLowerCase() : slice).indexOf(fold ? needle.toLowerCase() : needle);
  const s = from + Math.max(at, 0);
  return [s, Math.min(s + needle.length, input.text.length)];
}

const spanOf = (input: TextInput, r: Rule, a: [number, number], b: [number, number]): Finding =>
  finding(r, input, Math.min(a[0], b[0]), Math.max(a[1], b[1]));
const declFinding = (input: TextInput, r: Rule, d: UiDecl) => finding(r, input, d.offset, d.endOffset);

const FROM_CLS = new RegExp(`^from-(${GRADIENT_FROM_NAMES.join("|")})-\\d{2,3}(?:/\\d{1,3})?$`);
const TO_CLS = new RegExp(`^to-(${GRADIENT_TO_NAMES.join("|")})-\\d{2,3}(?:/\\d{1,3})?$`);
const GRADIENT_CLS = /^bg-(?:gradient|linear)-to-/;
const GRADIENT_FN = /(?:linear|radial)-gradient\(/i;

const purpleGradient = uiRule(
  {
    id: "ui.purple-gradient", name: "purple gradient", severity: "info",
    why: "A purple, violet or indigo gradient into pink, blue or cyan is the most repeated default treatment on landing pages.",
    howToFix: "Use the brand's own colour as a flat fill, or a gradient between two tones of it; keep gradients for one deliberate spot.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const el of doc.all) {
      const cls = classList(el);
      if (!cls.some((c) => GRADIENT_CLS.test(c.base))) continue;
      const from = cls.map((c) => ({ ...c, m: FROM_CLS.exec(c.base) })).find((c) => c.m);
      const to = from && cls.map((c) => ({ ...c, m: TO_CLS.exec(c.base) })).find((c) => c.m && c.m[1] !== from.m![1]);
      if (from && to) out.push(spanOf(input, r, from.span, to.span));
    }
    for (const d of doc.decls) {
      if (!GRADIENT_FN.test(d.value)) continue;
      // shortcut: only the first 32 stops are compared (the pair check is quadratic); real gradients have far fewer.
      const hues = colorsIn(d.value).filter((c) => chroma(c) >= MIN_CHROMA).slice(0, 32).map(hue);
      const hit = hues.some((a, i) => inBand(a, GRADIENT_FROM_HUES) && hues.some((b, j) => j !== i && inBand(b, GRADIENT_TO_HUES) && hueGap(a, b) >= MIN_HUE_GAP));
      if (hit) out.push(declFinding(input, r, d));
    }
    return out;
  },
);

const CLIP_PROP = /^(?:-webkit-)?background-clip$/i;
const FILL_PROP = /^(?:color|-webkit-text-fill-color)$/i;
const isClearFill = (d: UiDecl) => FILL_PROP.test(d.prop) && (/^transparent$/i.test(d.value.trim()) || parseColor(d.value)?.alpha === 0);

const gradientText = uiRule(
  {
    id: "ui.gradient-text", name: "gradient text", severity: "info",
    why: "Text clipped to a gradient background is a stock hero treatment, and it lowers contrast at the gradient's light end.",
    howToFix: "Set the heading in one solid colour; carry emphasis with weight, size or a single accent word.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const el of doc.all) {
      const cls = classList(el);
      const clip = cls.find((c) => c.base === "bg-clip-text");
      const clear = cls.find((c) => c.base === "text-transparent");
      if (clip && clear) out.push(spanOf(input, r, clip.span, clear.span));
    }
    // A CSS rule is a run of declarations with one selector.
    for (let i = 0; i < doc.decls.length; ) {
      let j = i;
      while (j < doc.decls.length && doc.decls[j]!.selector === doc.decls[i]!.selector) j++;
      const rule = doc.decls.slice(i, j);
      const clip = rule.find((d) => CLIP_PROP.test(d.prop) && /\btext\b/i.test(d.value));
      if (clip && rule.some(isClearFill)) out.push(declFinding(input, r, clip));
      i = j;
    }
    return out;
  },
);

// Splits a box-shadow list on top-level commas.
function shadowLayers(value: string): string[] {
  const out: string[] = [];
  let depth = 0, start = 0;
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (c === "(") depth++;
    else if (c === ")" && depth) depth--;
    else if (c === "," && !depth) { out.push(value.slice(start, i)); start = i + 1; }
  }
  out.push(value.slice(start));
  return out;
}

// A layer with no offset, some blur and a saturated colour. Zero blur is a focus ring, inset is an inner tint.
function isGlow(layer: string): boolean {
  if (/\binset\b/i.test(layer)) return false;
  const color = colorsIn(layer)[0];
  if (!color || color.alpha === 0 || chroma(color) < MIN_CHROMA) return false;
  const lengths = layer.replace(/#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^()]*\)/gi, " ").split(/\s+/).filter((t) => /^-?(?:\d+\.?\d*|\.\d+)[a-z%]*$/i.test(t)).map(parseFloat);
  return lengths.length >= 3 && lengths[0] === 0 && lengths[1] === 0 && lengths[2]! > 0;
}

const SHADOW_CLS = /^shadow-([a-z]+-\d{2,3}(?:\/\d{1,3})?)$/;

/** Glow findings with zero offset (CSS or `shadow-[0_0_...]`). Only these count as strong for ui.cluster: a colour class like `shadow-cyan-500/50` next to `shadow-lg` is in Tailwind's own docs. */
export const zeroOffsetGlows = new WeakSet<Finding>();

const glowShadow = uiRule(
  {
    id: "ui.glow-shadow", name: "coloured glow shadow", severity: "info",
    why: "A saturated shadow with no offset reads as a neon glow, a default decoration on cards and buttons.",
    howToFix: "Use a neutral shadow with a small downward offset to show elevation, or a border; keep any glow for one focal element.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const el of doc.all)
      for (const c of classList(el)) {
        const m = SHADOW_CLS.exec(c.base);
        const color = m && parseColor(m[1]!);
        if (color && chroma(color) >= MIN_CHROMA) out.push(finding(r, input, ...c.span));
      }
    for (const d of doc.decls)
      if (d.prop.toLowerCase() === "box-shadow" && shadowLayers(d.value).some(isGlow)) {
        const f = declFinding(input, r, d);
        zeroOffsetGlows.add(f);
        out.push(f);
      }
    return out;
  },
);

const cream = parseColor(CREAM.hex)!, terracotta = parseColor(TERRACOTTA.hex)!;
const VAR = /var\(\s*(--[\w-]+)[^()]*\)/g;

const creamTerracotta = uiRule(
  {
    id: "ui.cream-terracotta", name: "cream background with terracotta accent", severity: "info",
    why: "A warm cream ground with a terracotta or clay accent is the 2026 default palette that vendor design guidance names.",
    howToFix: "Pick the palette from the subject (its materials, photos or existing brand) and move away from the stock warm pair.",
  },
  (input, doc, r) => {
    const vars = new Map(doc.decls.filter((d) => d.prop.startsWith("--")).map((d) => [d.prop, d.value]));
    // Custom properties resolve one level, inside this file only.
    const colors = (d: UiDecl) => colorsIn(d.value.replace(VAR, (m, name: string) => vars.get(name) ?? m));
    const near = (d: UiDecl, target: Oklab, max: number) => colors(d).some((c) => oklabDistance(c, target) <= max);
    // Tailwind palette classes are not read for the accent: none is near terracotta except amber-600, which is not clay.
    const bg = doc.decls.find((d) => /^background(?:-color)?$/i.test(d.prop) && near(d, cream, CREAM.max));
    const accent = bg && doc.decls.find((d) => near(d, terracotta, TERRACOTTA.max));
    if (!bg || !accent) return [];
    return [...new Set([bg, accent])].sort((a, b) => a.offset - b.offset).map((d) => declFinding(input, r, d));
  },
);

const SEP = " · ";

const middleDotMeta = uiRule(
  {
    id: "ui.middle-dot-meta", name: "meta joined with middle dots", severity: "info",
    why: "Three or more items joined with spaced middle dots ('A · B · C') is template chrome that vendor design guidance names.",
    howToFix: "Give each item its own element with a label, or keep the one item the reader needs; use a list where order matters.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const el of doc.all) {
      if (el.textOffset < 0 || !el.text.includes(SEP)) continue;
      const parts = el.text.split(SEP);
      for (let i = 0; i < parts.length; ) {
        let j = i;
        while (j < parts.length && parts[j]!.trim()) j++;
        if (j - i >= 3) {
          const run = parts.slice(i, j).join(SEP).trim();
          out.push(finding(r, input, ...locate(input, run, el.textOffset, el.text.length * 4 + 200)));
          break;
        }
        i = j + 1;
      }
    }
    return out;
  },
);

const DASH_LABEL = /^[A-Z][A-Z0-9 ]{1,}\s[\u2014\u2013]\s/;

const spacedDashLabel = uiRule(
  {
    id: "ui.spaced-dash-label", name: "caps label with a spaced dash", severity: "info",
    why: "A label built as 'WORD, spaced dash, fragment' is template chrome that vendor design guidance names.",
    howToFix: "Write the label as a short sentence, or split it into a small heading and a line of text.",
  },
  (input, doc, r) =>
    doc.all.flatMap((el) => {
      const m = el.textOffset < 0 ? null : DASH_LABEL.exec(el.text);
      return m ? [finding(r, input, ...locate(input, m[0], el.textOffset, el.text.length * 4 + 200))] : [];
    }),
);

const EMOJI = /^(?=\p{Extended_Pictographic})(?:\p{Emoji_Presentation}|.️)/u;
const EMOJI_ONLY = /^[\p{Extended_Pictographic}\p{Emoji_Modifier}️‍\s]+$/u;
const ICON_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "li", "button"]);

function inNav(el: UiEl): boolean {
  // shortcut: looks up at most 50 ancestors, which covers any real nav markup.
  for (let p = el.parent, k = 0; p && k < 50; p = p.parent, k++) if (p.tag.toLowerCase() === "nav") return true;
  return false;
}

const emojiIcons = uiRule(
  {
    id: "ui.emoji-icons", name: "emoji used as an icon", severity: "info",
    why: "An emoji in front of every heading, list item, nav link or button stands in for an icon set and renders differently on every platform.",
    howToFix: "Use one icon set drawn for the interface, or drop the icon when the text already says it.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const el of doc.all) {
      const tag = el.tag.toLowerCase();
      if (!ICON_TAGS.has(tag) && !(tag === "a" && inNav(el))) continue;
      const first = el.children[0];
      const childFirst = first && (el.textOffset < 0 || first.offset < el.textOffset);
      const m = !childFirst && el.textOffset >= 0 ? EMOJI.exec(el.text) : null;
      if (m) out.push(finding(r, input, el.textOffset, el.textOffset + m[0].length));
      else if (childFirst && !first.children.length && first.textOffset >= 0 && EMOJI.test(first.text) && EMOJI_ONLY.test(first.text))
        out.push(finding(r, input, first.textOffset, first.textOffset + first.text.length));
    }
    return out;
  },
);

// Stories, fixtures, mocks and tests hold demo people on purpose. Not "/test" alone: that would skip /testimonials/.
const DEMO_PATH = /\.stories\.|(?:^|\/)(?:fixtures|__mocks__)\/|(?:^|\/)(?:tests?|__tests__|testing)\/|\.(?:test|spec)\.[jt]sx?$/i;
const PEOPLE = [...PLACEHOLDER_PEOPLE, "+1 (555)"].map((p) => p.toLowerCase());

const placeholderPeople = uiRule(
  {
    id: "ui.placeholder-people", name: "placeholder person", severity: "info",
    why: "Stock demo names and 555 numbers left in shipped UI tell the reader the content is filler.",
    howToFix: "Use the real content, or a placeholder that clearly reads as one (a grey block, 'Your name'), and keep demo data in stories and fixtures.",
  },
  (input, doc, r) => {
    if (DEMO_PATH.test((input.path ?? "").replace(/\\/g, "/"))) return [];
    const out: Finding[] = [];
    for (const el of doc.all) {
      const text = el.text.toLowerCase();
      const attrs = Object.entries(el.attrs);
      const attrLen = attrs.reduce((n, [k, v]) => n + k.length + v.length + 4, 64);
      for (const p of PEOPLE) {
        if (el.textOffset >= 0 && text.includes(p)) out.push(finding(r, input, ...locate(input, p, el.textOffset, el.text.length * 4 + 200, true)));
        else if (attrs.some(([, v]) => v.toLowerCase().includes(p))) out.push(finding(r, input, ...locate(input, p, el.offset, attrLen, true)));
      }
    }
    return out;
  },
);

export const elementRules: Rule[] = [purpleGradient, gradientText, glowShadow, creamTerracotta, middleDotMeta, spacedDashLabel, emojiIcons, placeholderPeople];
