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
    php: "<p>\r\n</p><?php $a = <<<EOT\nx\nEOT; # c\n'q\n' ?>\n<i>",
    sh: "#!/bin/sh\ncat <<-EOF # c\n\tx\n\tEOF\necho $'a\\'b' \"c\nd\"\r\n",
    tf: 'a = "${b} # x"\r\nc = <<-EOT\n  ${d /* e\n */}\n  EOT\n// f\n',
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

test("unterminated one-line string ends at the newline", () => {
  const v = views('"open // x\n// y', "go");
  expect(v.comments.trim()).toBe("// y");
  expect(v.bare.split("\n")[0]!.trim()).toBe('"');
  expect(views("it's // x\n// y", "js").comments.trim()).toBe("// y");
});

test("unterminated multi-line string runs to end", () => {
  const v = views('"open\n// x', "rust");
  expect(v.comments.trim()).toBe("");
  expect(v.bare.trim()).toBe('"');
});

const flat = (s: string) => s.trim().replace(/\s+/g, " ");

test("php: # and // are comments, #[ is an attribute", () => {
  expect(flat(views("<?php\n#[Route]\n$a = 1; # c\n// d", "php").comments)).toBe("# c // d");
});

test("php: HTML outside tags is blanked in every view", () => {
  const v = views("<p># not</p><?php echo 1; // c ?><b>//x</b>", "php");
  expect(v.comments.trim()).toBe("// c");
  for (const view of [v.comments, v.code, v.bare]) {
    expect(view).not.toContain("#");
    expect(view).not.toContain("<p>");
    expect(view).not.toContain("//x");
  }
});

test("php: heredoc and nowdoc bodies are strings", () => {
  expect(views("<?php\n$a = <<<EOT\n// x\nEOT;\n", "php").comments.trim()).toBe("");
  expect(views("<?php\n$a = <<<'EOT'\n# y\nEOT; // z", "php").comments.trim()).toBe("// z");
});

test("sh: # at word start is a comment, $# and ${#x} are not", () => {
  expect(views("echo $# ${#x} a#b # c", "sh").comments.trim()).toBe("# c");
});

test("sh: shebang on line 1 is not a comment", () => {
  expect(views("#!/bin/bash\n# c", "sh").comments.trim()).toBe("# c");
});

test("sh: heredoc bodies are strings, <<- and quoted tags too", () => {
  expect(views("cat <<EOF\n# x\nEOF\n", "sh").comments.trim()).toBe("");
  expect(views("cat <<-'EOF'\n\t# y\n\tEOF\n# z", "sh").comments.trim()).toBe("# z");
  expect(views("cat <<EOF # c\nx\nEOF", "sh").comments.trim()).toBe("# c");
});

test("sh: $'...' with an escaped quote", () => {
  expect(views("echo $'it\\'s' # c", "sh").comments.trim()).toBe("# c");
});

test("sh: a backslash outside quotes escapes the next character", () => {
  expect(views("echo it\\'s # c\n'x # y'", "sh").comments.trim()).toBe("# c");
  expect(views('echo say\\"hi # c\n"x # y"', "sh").comments.trim()).toBe("# c");
  expect(views("echo \\# x # c", "sh").comments.trim()).toBe("# c");
});

test("tf: #, // and /* */ are comments; ${} inside strings is code", () => {
  const v = views('a = "${b} # no" # yes', "tf");
  expect(v.comments.trim()).toBe("# yes");
  expect(v.bare.replace(/ +/g, " ")).toBe('a = "${b} " ');
  expect(flat(views("// a\n/* b */ x", "tf").comments)).toBe("// a /* b */");
});

test("tf: heredoc <<EOT and <<-EOT", () => {
  expect(views("a = <<EOT\n# x\nEOT\n# z", "tf").comments.trim()).toBe("# z");
  expect(views("a = <<-EOT\n  # x ${b}\n  EOT\n", "tf").comments.trim()).toBe("");
});

test("unterminated heredoc runs to end", () => {
  expect(views("cat <<EOF\n# x", "sh").comments.trim()).toBe("");
  expect(views("<?php\n$a = <<<EOT\n// x", "php").comments.trim()).toBe("");
  expect(views("a = <<EOT\n# x", "tf").comments.trim()).toBe("");
});

test("empty input gives three empty views", () => {
  for (const lang of Object.keys(LANGS) as Lang[]) expect(views("", lang)).toEqual({ comments: "", code: "", bare: "" });
});
