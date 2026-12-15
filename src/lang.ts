const ID = new Set("yang dan di ini untuk dengan tidak itu dari ke adalah juga atau pada akan bisa kita saya".split(" "));
const EN = new Set("the and of to is that for with not it are was this be on you".split(" "));

// Stopword vote. Short or tied input falls back to English.
export function detectLanguage(text: string): "en" | "id" {
  let id = 0;
  let en = 0;
  for (const w of text.toLowerCase().match(/[a-z]+/g) ?? []) {
    if (ID.has(w)) id++;
    else if (EN.has(w)) en++;
  }
  return id + en >= 3 && id > en ? "id" : "en";
}
