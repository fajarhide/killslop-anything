const ID = new Set("yang dan di ini untuk dengan tidak itu dari ke adalah juga atau pada akan bisa kita saya".split(" "));
const EN = new Set("the and of to is that for with not it are was this be on you".split(" "));

const count = (text: string, re: RegExp) => text.match(re)?.length ?? 0;

// Kana at 15% of letters with Han and kana at 35% picks Japanese, checked before Chinese.
// Han at 35% of letters picks Chinese: a balanced English and Chinese file sits near 27% and keeps its Latin pack.
// Kana or hangul above 1% otherwise means Japanese or Korean, which stays en.
// Otherwise a stopword vote. Short or tied input falls back to English.
export function detectLanguage(text: string): "en" | "id" | "zh" | "ja" {
  const letters = count(text, /\p{L}/gu);
  if (letters > 0) {
    const kana = count(text, /[\p{Script=Hiragana}\p{Script=Katakana}ーｰ]/gu);
    const han = count(text, /\p{Script=Han}/gu);
    const other = count(text, /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu);
    if (kana / letters >= 0.15 && (han + kana) / letters >= 0.35) return "ja";
    if (han / letters >= 0.35 && other / letters <= 0.01) return "zh";
  }
  let id = 0;
  let en = 0;
  for (const w of text.toLowerCase().match(/[a-z]+/g) ?? []) {
    if (ID.has(w)) id++;
    else if (EN.has(w)) en++;
  }
  return id + en >= 3 && id > en ? "id" : "en";
}
