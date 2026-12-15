import { expect, test } from "bun:test";
import { LANGS, type Lang } from "../../src/loaders/source/langs";
import { scan } from "../../src/loaders/source/scan";

const views = (src: string, lang: Lang) => scan(src, lang);

test("go: line and block comments go to comments only", () => {
  const v = views("x := 1 // note\n/* a */ y", "go");
  expect(v.comments).toBe(" ".repeat(7) + "// note\n/* a */  ");
  expect(v.code).toBe("x := 1" + " ".repeat(8) + "\n" + " ".repeat(8) + "y");
});

test("go: // inside a raw backtick string is not a comment", () => {
  const v = views("s := `http://a`", "go");
  expect(v.comments.trim()).toBe("");
  expect(v.bare).toBe("s := `" + " ".repeat(8) + "`");
  expect(v.code).toBe("s := `http://a`");
});

test("rust: nested block comments", () => {
  expect(views("/* a /* b */ c */ x", "rust").code.trim()).toBe("x");
});

test('rust: raw string r#"..."# with a quote inside', () => {
  const v = views('r#"say "hi" // no"#', "rust");
  expect(v.comments.trim()).toBe("");
  expect(v.bare.replace(/ +/g, " ")).toBe('r#" "#');
});

test("rust: lifetime is not a char literal", () => {
  expect(views("fn f<'a>(x: &'a str) // c", "rust").comments.trim()).toBe("// c");
  expect(views("let c = '/'; // c", "rust").comments.trim()).toBe("// c");
});

test("js: template literal with ${} keeps the interpolation as code", () => {
  const v = views("`a ${b /* c */} d`", "js");
  expect(v.comments.trim()).toBe("/* c */");
  expect(v.bare.replace(/ +/g, " ")).toBe("` ${b } `");
});

test("js: nested template inside an interpolation", () => {
  const v = views("`a ${f(`x ${y}`, {k: 1})} // no` // yes", "js");
  expect(v.comments.trim()).toBe("// yes");
});

test("js: regex literal with // is not a comment", () => {
  expect(views("const r = /\\/\\/x/; // real", "js").comments.trim()).toBe("// real");
  expect(views("return /[/]/.test(s) // real", "js").comments.trim()).toBe("// real");
  expect(views("a = b / c / d // real", "js").bare).toBe("a = b / c / d        ");
});

test("ts: same table as js", () => {
  expect(LANGS.ts).toEqual(LANGS.js);
  const src = "`a ${b /* c */} d`";
  expect(views(src, "ts")).toEqual(views(src, "js"));
});

test("every view has the input length and keeps newlines", () => {
  const samples: Record<string, string> = {
    go: 'package x\r\n// c\nvar s = "a\\"b" /* d\ne */ + `r\nw`\n',
    rust: "fn f<'a>() {\n  /* x /* y\n */ */ let c = '\\n'; r#\"q\n\"#\n}\n",
    js: "const t = `a\n${x /* y\n */}`; // z\r\nconst r = /a\\/b/g;\n",
    ts: "let s: string = 'x' // y\n/* z\n */\n",
  };
  for (const [lang, src] of Object.entries(samples)) {
    const v = views(src, lang as Lang);
    for (const view of [v.comments, v.code, v.bare]) {
      expect(view.length).toBe(src.length);
      for (let i = 0; i < src.length; i++) {
        if (src[i] === "\n" || src[i] === "\r") expect(view[i]).toBe(src[i]);
        else expect(view[i] === " " || view[i] === src[i]).toBe(true);
      }
    }
  }
});

test("CRLF kept", () => {
  const v = views("a // b\r\nc", "go");
  for (const view of [v.comments, v.code, v.bare]) expect(view.slice(6, 8)).toBe("\r\n");
  expect(v.comments.trim()).toBe("// b");
});

test("surrogate pair stays whole", () => {
  const v = views("// \u{1F680}\nx", "go");
  expect(v.comments).toBe("// \u{1F680}\n ");
  expect(v.code).toBe("     \nx");
});

test("unterminated block comment runs to end", () => {
  const v = views("x /* open", "go");
  expect(v.comments.trim()).toBe("/* open");
  expect(v.code.trim()).toBe("x");
});

test("unterminated string runs to end", () => {
  const v = views('"open // x', "go");
  expect(v.comments.trim()).toBe("");
  expect(v.bare.trim()).toBe('"');
});
