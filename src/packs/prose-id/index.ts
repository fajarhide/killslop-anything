import { patternRule } from "../../core/rule";
import type { Pack, Rule } from "../../core/types";
import { dashRules, emojiHeadingRule, SENT, summaryEndingRule } from "../shared";
import recipe from "./recipe.md" with { type: "text" };

const P = "prose.id";
const re = (s: string, f = "gi") => new RegExp(s, f);

const rules: Rule[] = [
  ...dashRules("id"),
  patternRule({
    id: `${P}.sycophancy`, name: "basa-basi asisten", severity: "warn",
    why: "Chat-assistant pleasantries left in the text.", howToFix: "Delete them.",
    patterns: [
      re(`${SENT}(?:Tentu saja!|Tentu!|Pertanyaan yang (?:bagus|menarik)[!.,])`, "gim"),
      /\bSemoga (?:bermanfaat|membantu)(?: ya)?[!.]?\s*$/gi,
    ],
  }),
  patternRule({
    id: `${P}.mari-kita`, name: "mari kita selami", severity: "warn",
    why: "A stock opener translated from `let's dive in`.", howToFix: "Start with the point.",
    patterns: [/\bMari kita (?:selami|jelajahi|telusuri|kupas)\b/gi],
  }),
  patternRule({
    id: `${P}.di-era`, name: "di era digital", severity: "warn",
    why: "A scene-setting opener that fits any topic.", howToFix: "Delete it and start with the fact.",
    patterns: [/\bdi era (?:digital|modern|saat ini|sekarang)\b|\bdi dunia yang (?:terus|semakin) (?:berkembang|berubah)\b/gi],
  }),
  patternRule({
    id: `${P}.binary-contrast`, name: "bukan X, melainkan Y", severity: "info",
    why: "A straw man set up to be knocked down.", howToFix: "State Y directly.",
    patterns: [
      /\bbukan (?:hanya|sekadar|cuma) [^.!?\n]{1,60}?,? (?:tetapi|melainkan|namun|tapi)\b/gi,
      /\b(?:ini|itu) bukan soal [^.!?\n]{1,60}?(?:, |\. )(?:melainkan|tapi|tetapi)\b/gi,
    ],
  }),
  patternRule({
    id: `${P}.empty-phrase`, name: "frasa kosong", severity: "warn",
    why: "Filler that delays the point.", howToFix: "Delete it and keep the rest of the sentence.",
    patterns: [/\b(?:perlu dicatat bahwa|penting untuk (?:dicatat|diingat)|perlu diingat bahwa|tidak (?:dapat|bisa) dipungkiri)\b/gi],
  }),
  summaryEndingRule(`${P}.summary-ending`, /^(?:Pada akhirnya,|Kesimpulannya,|Secara keseluruhan,|Singkatnya,)/i,
    "The reader was just there; a recap adds nothing.", "End on the last concrete point or next step."),
  patternRule({
    id: `${P}.puffery`, name: "peran penting", severity: "warn",
    why: "Tells the reader something matters instead of showing why.", howToFix: "State the fact.",
    patterns: [/\bmemainkan peran (?:yang )?(?:sangat )?(?:penting|krusial|vital|kunci)\b|\bmenjadi bukti nyata\b|\btonggak (?:penting|sejarah)\b/gi],
  }),
  patternRule({
    id: `${P}.stock-words`, name: "kata serapan klise", severity: "warn",
    why: "Loanwords that model output overuses and that say little.", howToFix: "Use the plain Indonesian word or the concrete fact.",
    patterns: [/\b(?:krusial|esensial|holistik|transformatif|memberdayakan|solusi inovatif)\b|\blanskap\b(?! alam)/gi],
  }),
  patternRule({
    id: `${P}.superficial-analysis`, name: "hal ini menunjukkan bahwa", severity: "warn",
    why: "Claims meaning without showing it.", howToFix: "Say what the fact lets the reader do, or cut it.",
    patterns: [/\bHal ini (?:menunjukkan|mencerminkan|menegaskan) bahwa\b/gi],
  }),
  patternRule({
    id: `${P}.weasel`, name: "para ahli sepakat", severity: "info",
    why: "A claim with no source.", howToFix: "Name the source or cut the claim.",
    patterns: [
      /\bpara ahli (?:sepakat|mengatakan|menyebutkan)\b/gi,
      /(?<!\b(?:19|20)\d{2}\b[^.!?\n]{0,200})\b(?:studi|penelitian|riset) menunjukkan\b(?![^.!?\n]{0,200}\b(?:19|20)\d{2}\b)/gi,
    ],
  }),
  patternRule({
    id: `${P}.transition-opener`, name: "selain itu", severity: "info",
    why: "Stock transitions stack sentences without connecting them.", howToFix: "Join the sentences or drop the word.",
    patterns: [
      re(`${SENT}(?:Selain itu|Lebih lanjut|Tidak hanya itu|Tak hanya itu),`, "gim"),
      // Paragraph start only: mid-paragraph these usually connect a real cause.
      /(?<=^|\n\r?\n)(?:Dengan demikian|Oleh karena itu),/g,
    ],
  }),
  patternRule({
    id: `${P}.filler`, name: "dalam hal ini", severity: "info",
    why: "Bureaucratic filler.", howToFix: "Delete it.",
    patterns: [/\bdalam hal ini\b|\bterkait dengan hal tersebut\b/gi, re(`${SENT}Adapun\\b`, "gim")],
  }),
  patternRule({
    id: `${P}.listicle-opener`, name: "berikut adalah beberapa", severity: "info",
    why: "A listicle opener announcing a list instead of giving it.", howToFix: "Give the list.",
    patterns: [/\bBerikut (?:adalah|ini) (?:beberapa|daftar)\b/gi],
  }),
  patternRule({
    id: `${P}.promo-words`, name: "kata promosi", severity: "info",
    why: "Press-release words that sound like progress and carry no fact.", howToFix: "Say what changed, with the number if there is one.",
    patterns: [/\b(?:hadir untuk|menghadirkan|kian|ekosistem|sinergi|optimal|memanfaatkan|mulus|seamless)\b/gi],
  }),
  emojiHeadingRule(P),
];

export const proseId: Pack = { id: "prose-id", name: "Prose (Indonesian)", lang: "id", inputKinds: ["text"], rules, recipe };
