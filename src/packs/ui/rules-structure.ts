import { finding } from "../../core/rule";
import type { Finding, Rule, TextInput } from "../../core/types";
import { hue, parseColor } from "./color";
import { SPARKLE_ICONS } from "./data";
import { uiRule } from "./rule";
import { baseClass, type UiDecl, type UiDoc, type UiEl } from "./scan";

type Cls = { base: string; span: [number, number] };
const classList = (el: UiEl): Cls[] => el.classes.map((c, k) => ({ base: baseClass(c), span: el.classOffsets[k]! }));
const findCls = (el: UiEl, re: RegExp) => classList(el).find((c) => re.test(c.base));
/** The span of the tag name, `div` in `<div class=...>`. */
const nameSpan = (el: UiEl): [number, number] => [el.offset + 1, el.offset + 1 + el.tag.length];
const clsFinding = (input: TextInput, r: Rule, cs: Cls[]) =>
  finding(r, input, Math.min(...cs.map((c) => c.span[0])), Math.max(...cs.map((c) => c.span[1])));
const elFinding = (input: TextInput, r: Rule) => (el: UiEl) => finding(r, input, ...nameSpan(el));

/** Every run of siblings: the roots and each element's children. */
const siblingGroups = (doc: UiDoc) => [doc.roots, ...doc.all.map((e) => e.children)].filter((g) => g.length > 1);

// shortcut: looks at most 40 elements below `el`, which covers a card and its icon wrapper; deeper markup is missed.
function descendants(el: UiEl, limit = 40): UiEl[] {
  const out: UiEl[] = [];
  for (let q = [...el.children]; q.length && out.length < limit; ) {
    const e = q.shift()!;
    out.push(e);
    q.push(...e.children.slice(0, limit));
  }
  return out;
}

const SMALL_TEXT = /^text-(?:xs|sm)$/;

const BLUR_CLS = /^backdrop-blur(?:-|$)/;
const TRANSLUCENT_CLS = /^bg-(?:white|black)\/\d{1,2}$/;
const ARBITRARY_BG = /^bg-\[(.+)\]$/;
const COLOR_IN = /#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^()]*\)/i;
const clearish = (value: string) => {
  const m = COLOR_IN.exec(value);
  const c = m && parseColor(m[0]);
  return !!c && c.alpha < 0.3;
};

const glassStack = uiRule(
  {
    id: "ui.glass-stack", name: "stacked glass panels", severity: "info",
    why: "Three or more blurred, see-through panels on one page is the stock glassmorphism look, and text on them loses contrast.",
    howToFix: "Keep the blur for one layer that floats over content, such as a sticky nav, and give the other panels solid backgrounds.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const el of doc.all) {
      const blur = findCls(el, BLUR_CLS);
      if (!blur) continue;
      const bg = classList(el).find((c) => TRANSLUCENT_CLS.test(c.base) || (ARBITRARY_BG.test(c.base) && clearish(c.base.replace(/_/g, " "))));
      if (bg) out.push(clsFinding(input, r, [blur]));
    }
    // A CSS rule is a run of declarations with one selector.
    for (let i = 0; i < doc.decls.length; ) {
      let j = i;
      while (j < doc.decls.length && doc.decls[j]!.selector === doc.decls[i]!.selector) j++;
      const rule = doc.decls.slice(i, j);
      const blur = rule.find((d: UiDecl) => /^(?:-webkit-)?backdrop-filter$/i.test(d.prop) && /blur\(/i.test(d.value));
      if (blur && rule.some((d) => /^background(?:-color)?$/i.test(d.prop) && clearish(d.value))) out.push(finding(r, input, blur.offset, blur.endOffset));
      i = j;
    }
    return out.length >= 3 ? out : [];
  },
);

const TRACKING = /^tracking-(?:wide|wider|widest|\[[^\]]+\])$/;

const eyebrowCaps = uiRule(
  {
    id: "ui.eyebrow-caps", name: "small caps eyebrow over a heading", severity: "info",
    why: "A tiny, letter-spaced, uppercase label above every section heading is a template habit; it repeats the heading and adds noise.",
    howToFix: "Drop the label and let the heading carry the section, or fold the label's words into the heading.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const g of siblingGroups(doc))
      for (let i = 0; i + 1 < g.length; i++) {
        if (!/^h[1-3]$/i.test(g[i + 1]!.tag)) continue;
        const el = g[i]!;
        const cs = [findCls(el, /^uppercase$/), findCls(el, TRACKING), findCls(el, SMALL_TEXT)];
        if (cs.every(Boolean)) out.push(clsFinding(input, r, cs as Cls[]));
      }
    return out;
  },
);

const heroPill = uiRule(
  {
    id: "ui.hero-pill", name: "announcement pill above the hero heading", severity: "info",
    why: "A small rounded, bordered badge right above the main heading ('New', 'v2 is out') is the default hero opener.",
    howToFix: "Put real news in the heading or the line under it, or drop the badge when there is no news.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const g of siblingGroups(doc))
      for (let i = 0; i + 1 < g.length; i++) {
        if (g[i + 1]!.tag.toLowerCase() !== "h1") continue;
        const el = g[i]!;
        const cs = [findCls(el, /^rounded-full$/), findCls(el, /^border$/), findCls(el, SMALL_TEXT)];
        if (cs.every(Boolean)) out.push(clsFinding(input, r, cs as Cls[]));
      }
    return out;
  },
);

const ARROW_END = /(?:→|↗|->)$/;
const ARROW_ICON = /^Arrow(?:Up)?Right(?:Icon)?$/;

const arrowButtons = uiRule(
  {
    id: "ui.arrow-buttons", name: "arrow on every call to action", severity: "info",
    why: "Ending every button and link with an arrow makes them all look equally urgent, so none stands out.",
    howToFix: "Keep an arrow on the one link that leads somewhere new, and let the other labels name the action on their own.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const el of doc.all) {
      const tag = el.tag.toLowerCase();
      if (tag !== "a" && tag !== "button") continue;
      const icon = descendants(el, 10).find((d) => ARROW_ICON.test(d.tag));
      const m = !icon && el.textOffset >= 0 ? ARROW_END.exec(el.text) : null;
      if (icon) out.push(finding(r, input, ...nameSpan(icon)));
      else if (m) {
        // The text ends in the arrow, so the first match after textOffset is inside this element.
        const at = input.text.indexOf(m[0], el.textOffset);
        out.push(finding(r, input, at, at + m[0].length));
      }
    }
    return out.length >= 3 ? out : [];
  },
);

const GRID_CLS = /^grid-cols-(?:3|6)$/;
const ICON_NAME = /^(?:svg|i)$|^[A-Z]\w*Icon$|^Icon(?:[A-Z]\w*)?$/;
const SPARKLE_NAMES = new Set(SPARKLE_ICONS.flatMap((n) => [n, `${n}Icon`]));
const isIcon = (el: UiEl) => ICON_NAME.test(el.tag) || SPARKLE_NAMES.has(el.tag);

const iconCardGrid = uiRule(
  {
    id: "ui.icon-card-grid", name: "grid of identical icon cards", severity: "info",
    why: "Three or six identical cards, each an icon, a title and a line, is the stock feature section and says little about the product.",
    howToFix: "Show the features at work (a screenshot, an example, a number), or vary the layout so the most important one leads.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const el of doc.all) {
      const kids = el.children;
      if ((kids.length !== 3 && kids.length !== 6) || !findCls(el, GRID_CLS)) continue;
      const key = (e: UiEl) => classList(e).map((c) => c.base).join(" ");
      const k0 = key(kids[0]!);
      if (kids.every((c) => key(c) === k0 && descendants(c).some(isIcon))) out.push(...kids.map(elFinding(input, r)));
    }
    return out;
  },
);

const CARD_ROUND = /^rounded-(?:xl|2xl|3xl)$/;
const CARD_SHADOW = /^shadow-(?:md|lg|xl)$/;

const uniformCardKit = uiRule(
  {
    id: "ui.uniform-card-kit", name: "uniform rounded shadow cards", severity: "info",
    why: "A row of cards that all share the same large radius and soft shadow is the default card kit; nothing in it is ranked.",
    howToFix: "Let the content set the shape: a list, a table or one featured item, and keep shadows for things that really float.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const g of siblingGroups(doc)) {
      const by = new Map<string, Array<[Cls, Cls]>>();
      for (const el of g) {
        const round = findCls(el, CARD_ROUND), shadow = round && findCls(el, CARD_SHADOW);
        if (!round || !shadow) continue;
        const key = `${round.base} ${shadow.base}`;
        const cards = by.get(key);
        if (cards) cards.push([round, shadow]);
        else by.set(key, [[round, shadow]]);
      }
      for (const cards of by.values()) if (cards.length >= 3) out.push(...cards.map((cs) => clsFinding(input, r, cs)));
    }
    return out;
  },
);

const STAT = /^\d+(\.\d+)?\s?[%KkMx+]?\+?$/;

// The first two text runs inside `el`, in source order.
function firstTexts(el: UiEl): Array<{ text: string; at: number }> {
  return [el, ...descendants(el, 20)]
    .filter((e) => e.textOffset >= 0)
    .map((e) => ({ text: e.text, at: e.textOffset }))
    .sort((a, b) => a.at - b.at)
    .slice(0, 2);
}

const statBanner = uiRule(
  {
    id: "ui.stat-banner", name: "row of big numbers", severity: "info",
    why: "Three or four big numbers with short labels ('10K+ users', '99.9% uptime') is the stock social-proof band, and readers skim past it.",
    howToFix: "Keep the one number that matters and say where it comes from, or show a customer and what changed for them.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const g of siblingGroups(doc)) {
      const stats = g.flatMap((el) => {
        const [num, label] = firstTexts(el);
        const words = label?.text.split(/\s+/).length ?? 0;
        return num && STAT.test(num.text) && words >= 2 && words <= 4 ? [num] : [];
      });
      // Bare integers are step numbers or years; a real stat row has a unit or a decimal somewhere.
      if ((stats.length === 3 || stats.length === 4) && stats.some((s) => !/^\d+$/.test(s.text))) out.push(...stats.map((s) => finding(r, input, s.at, s.at + s.text.length)));
    }
    return out;
  },
);

const ROUND_STYLE = /border-?radius\s*:\s*(?:['"]\s*)?(?:50%|100%|9999px)/i;
const BG_STYLE = /background(?:-?color)?\s*:\s*['"]?\s*([^;'"},]+)/i;
type Light = "red" | "yellow" | "green";
const LIGHTS: Array<[Light, number, number]> = [["red", 345, 45], ["yellow", 60, 115], ["green", 120, 170]];

function lightOf(el: UiEl): Light | undefined {
  const style = el.attrs.style ?? "";
  if (!findCls(el, /^rounded-full$/) && !ROUND_STYLE.test(style)) return;
  const bg = findCls(el, /^bg-/)?.base.slice(3);
  const value = bg?.startsWith("[") ? bg.slice(1, -1) : bg ?? BG_STYLE.exec(style)?.[1];
  const c = value && parseColor(value);
  if (!c || Math.hypot(c.a, c.b) < 0.08) return;
  const h = hue(c);
  return LIGHTS.find(([, lo, hi]) => (lo <= hi ? h >= lo && h <= hi : h >= lo || h <= hi))?.[0];
}

const fakeTerminal = uiRule(
  {
    id: "ui.fake-terminal", name: "fake window traffic lights", severity: "info",
    why: "Red, yellow and green dots drawn on a box to fake a macOS window frame is a stock hero prop.",
    howToFix: "Show the real output plainly in a code block, or use a real screenshot of the tool.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const g of siblingGroups(doc)) {
      const lights = g.map(lightOf);
      for (let i = 0; i + 2 < g.length; i++)
        if (lights[i] === "red" && lights[i + 1] === "yellow" && lights[i + 2] === "green") out.push(...g.slice(i, i + 3).map(elFinding(input, r)));
    }
    return out;
  },
);

const LUCIDE_NAMES = new Set(SPARKLE_ICONS.map((n) => n.replace(/([a-z])([A-Z0-9])/g, "$1-$2").toLowerCase()));

const sparkleIcons = uiRule(
  {
    id: "ui.sparkle-icons", name: "sparkle and rocket icons", severity: "info",
    why: "Sparkles, lightning bolts, rockets, robots and wands used as feature icons are the stock set; they say 'magic' instead of what the feature does.",
    howToFix: "Pick icons that show the feature itself, or drop the icons and let the text speak.",
  },
  (input, doc, r) => {
    const out: Finding[] = [];
    for (const el of doc.all) {
      const lucide = el.attrs["data-lucide"];
      if (SPARKLE_NAMES.has(el.tag)) out.push(finding(r, input, ...nameSpan(el)));
      else if (lucide && LUCIDE_NAMES.has(lucide)) {
        const at = input.text.indexOf(lucide, el.offset);
        out.push(finding(r, input, at, at + lucide.length));
      }
    }
    return out.length >= 3 ? out : [];
  },
);

export const structureRules: Rule[] = [glassStack, eyebrowCaps, heroPill, arrowButtons, iconCardGrid, uniformCardKit, statBanner, fakeTerminal, sparkleIcons];
