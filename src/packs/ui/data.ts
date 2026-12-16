// Tell lists for the ui pack. Vendor guidance moves (purple in 2025, cream and terracotta in 2026), so each list
// carries its source and the date read, and an update is a data change here, not a rule change.

/** An Oklch hue band in degrees, [lo, hi]; lo > hi wraps through 0. */
export type HueBand = [number, number];

// Purple gradients: Anthropic, "Prompting for frontend aesthetics" (2025-10-21),
// https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics ("purple gradients on white
// backgrounds"); measured as 28% of gradients on 500 landing pages, https://www.adriankrebs.ch/blog/design-slop/
// (2026-04-20). Bands cover Tailwind v3.4 indigo, violet, purple and fuchsia (hue 275 to 324).
export const GRADIENT_FROM_NAMES = ["purple", "violet", "indigo", "fuchsia"];
export const GRADIENT_FROM_HUES: HueBand[] = [[270, 330]];

// Where those gradients end: "Purple-to-blue gradients", https://github.com/pbakaus/impeccable (README, read
// 2026-12-16); purple-to-blue "usually in the hero", https://codemyspec.com/blog/vibe-coded-websites-look-the-same
// (no date, read 2026-12-16). Bands cover Tailwind v3.4 cyan, sky and blue (207 to 264), fuchsia and pink (321 to 4).
export const GRADIENT_TO_NAMES = ["pink", "blue", "cyan", "sky", "fuchsia"];
export const GRADIENT_TO_HUES: HueBand[] = [[200, 268], [315, 10]];

// Cream and terracotta: frontend-design SKILL.md in https://github.com/anthropics/skills (commit 41bbe19d,
// 2026-09-03), "a warm cream background (near #F4F1EA) ... a terracotta or warm-clay accent (often near #D97757)".
// `max` is the Oklab distance: cream stops short of neutral-100 and stone-100 (0.014), terracotta short of
// orange-500 (0.069).
export const CREAM = { hex: "#F4F1EA", max: 0.012 };
export const TERRACOTTA = { hex: "#D97757", max: 0.06 };

// Stock demo people: antislop-ui skill tell list (read 2026-12-16), "John Doe", "johndoe@example.com",
// "Sarah Chen updated a document". Compared case-insensitively.
export const PLACEHOLDER_PEOPLE = ["John Doe", "Jane Doe", "Sarah Chen", "johndoe@example.com"];

// Lucide icons repeated as feature icons: https://codemyspec.com/blog/vibe-coded-websites-look-the-same (no date,
// read 2026-12-16; the icon list came from a search snippet, not seen on the page) and the antislop-ui skill
// ("sparkle/robot/orb icons", read 2026-12-16).
export const SPARKLE_ICONS = ["Sparkles", "Zap", "Rocket", "Bot", "Wand2"];
