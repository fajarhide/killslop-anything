import { describe, expect, test } from "bun:test";
import { baseClass, scanUi } from "../../src/packs/ui/scan";
import { hue, oklabDistance, parseColor } from "../../src/packs/ui/color";

describe("markup", () => {
  test("html elements, classes, own text and children", () => {
    const doc = scanUi('<div class="a md:b">x<span>y</span></div>', "a.html");
    expect(doc.roots.length).toBe(1);
    const div = doc.roots[0]!;
    expect(div.tag).toBe("div");
    expect(div.classes).toEqual(["a", "md:b"]);
    expect(div.text).toBe("x");
    expect(div.line).toBe(1);
    expect(div.children.length).toBe(1);
    expect(div.children[0]!.tag).toBe("span");
    expect(div.children[0]!.text).toBe("y");
    expect(div.children[0]!.parent).toBe(div);
    expect(doc.all.length).toBe(2);
  });

  test("jsx class sources", () => {
    const a = scanUi('<a className={cn("px-4 bg-indigo-600", on && "ring")} />', "a.tsx");
    expect(a.all[0]!.classes).toEqual(["px-4", "bg-indigo-600", "ring"]);
    const b = scanUi("<a className={styles.x} />", "a.tsx");
    expect(b.all[0]!.classes).toEqual([]);
    const c = scanUi("const L = () => <ul>{items.map(i => <li key={i}>{i}</li>)}</ul>;", "a.tsx");
    const li = c.all.find((e) => e.tag === "li");
    expect(li).toBeDefined();
    expect(li!.parent!.tag).toBe("ul");
  });

  test("jsx string, template and other sources", () => {
    const doc = scanUi('<p className="a b" /><i className={`c d`} /><b className={`e ${f}`} /><u className={on ? "g" : "h"} />', "a.jsx");
    expect(doc.all.map((e) => e.classes)).toEqual([["a", "b"], ["c", "d"], [], []]);
  });

  test("vue :class and svelte class:", () => {
    expect(scanUi(`<div :class="clsx('a', 'b')"></div>`, "a.vue").all[0]!.classes).toEqual(["a", "b"]);
    expect(scanUi("<div class:active={on}></div>", "a.svelte").all[0]!.classes).toEqual(["active"]);
  });

  test("line numbers and class offsets", () => {
    const src = "\n\n\n\n\n\n" + '  <section class="p-4  shadow-[0_0_40px_rgba(168,85,247,.5)]">hi</section>';
    const doc = scanUi(src, "a.html");
    const el = doc.all[0]!;
    expect(el.line).toBe(7);
    el.classes.forEach((c, k) => expect(src.slice(...el.classOffsets[k]!)).toBe(c));
    expect(src.slice(el.textOffset, el.textOffset + el.text.length)).toBe("hi");
    const arb = doc.decls.find((d) => d.prop === "box-shadow");
    expect(arb?.value).toBe("0 0 40px rgba(168,85,247,.5)");
    expect(arb?.line).toBe(7);
  });

  test("jsx class offsets", () => {
    const src = 'const a =\n<a className={cn("px-4 bg-indigo-600", on && "ring")} />';
    const el = scanUi(src, "a.tsx").all[0]!;
    expect(el.line).toBe(2);
    el.classes.forEach((c, k) => expect(src.slice(...el.classOffsets[k]!)).toBe(c));
  });

  test("typescript generics are not elements", () => {
    const doc = scanUi("const a: Array<string> = f<T>(x);\nif (a < b) {}\nexport const C = () => <div>ok</div>;", "a.tsx");
    expect(doc.all.map((e) => e.tag)).toEqual(["div"]);
  });
});

describe("css", () => {
  test("one declaration", () => {
    const doc = scanUi(".card{box-shadow:0 0 40px rgba(168,85,247,.5)}", "a.css");
    expect(doc.decls.length).toBe(1);
    expect(doc.decls[0]).toMatchObject({ selector: ".card", prop: "box-shadow", value: "0 0 40px rgba(168,85,247,.5)", line: 1, offset: 6 });
  });

  test("style block in vue with lines", () => {
    const doc = scanUi('<template><div>x</div></template>\n<style scoped>\n.a {\n  color: red;\n}\n</style>', "a.vue");
    expect(doc.decls).toEqual([expect.objectContaining({ selector: ".a", prop: "color", value: "red", line: 4 })]);
  });

  test("comments and strings are skipped", () => {
    const doc = scanUi('/* .x{color:blue} */\n.a{ /* c */ content:"a;b{}"; color:red }', "a.scss");
    expect(doc.decls.map((d) => [d.selector, d.prop, d.value])).toEqual([[".a", "content", '"a;b{}"'], [".a", "color", "red"]]);
  });

  test("style attributes", () => {
    const doc = scanUi('<div style="color: red; background:#fff">x</div>', "a.html");
    expect(doc.decls.map((d) => [d.prop, d.value])).toEqual([["color", "red"], ["background", "#fff"]]);
  });
});

test("baseClass", () => {
  expect(baseClass("md:hover:!bg-indigo-600")).toBe("bg-indigo-600");
  expect(baseClass("[&:hover]:bg-[url(a:b)]")).toBe("bg-[url(a:b)]");
});

describe("colour", () => {
  test("parse", () => {
    expect(parseColor("#F4F1EA")).toBeDefined();
    expect(parseColor("rgb(244 241 234)")).toBeDefined();
    expect(parseColor("rgba(244, 241, 234, .5)")?.alpha).toBe(0.5);
    expect(parseColor("hsl(270 80% 60%)")).toBeDefined();
    expect(parseColor("indigo-500")).toBeDefined();
    expect(parseColor("white")).toBeDefined();
    expect(parseColor("nope")).toBeUndefined();
  });

  test("distance and hue", () => {
    expect(oklabDistance(parseColor("#F4F1EA")!, parseColor("#F3F0E9")!)).toBeLessThan(0.02);
    expect(oklabDistance(parseColor("rgb(244 241 234)")!, parseColor("#F4F1EA")!)).toBeLessThan(1e-9);
    const h = hue(parseColor("violet-500")!);
    expect(h).toBeGreaterThan(270);
    expect(h).toBeLessThan(310);
  });
});
