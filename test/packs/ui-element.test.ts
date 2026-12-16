import { describe, expect, test } from "bun:test";
import { loadText } from "../../src/loaders/text";
import { ui } from "../../src/packs/ui";

const rule = (id: string) => ui.rules.find((r) => r.id === `ui.${id}`)!;
const hits = (id: string, path: string, text: string) => rule(id).detect(loadText({ path, text })).map((f) => f.match);

describe("ui element rules", () => {
  test("a variant on the from class still counts", () => {
    expect(hits("purple-gradient", "a.tsx", '<div className="bg-gradient-to-r md:from-violet-500 to-pink-500" />')).toEqual([
      "md:from-violet-500 to-pink-500",
    ]);
  });

  test("a hover coloured shadow counts", () => {
    expect(hits("glow-shadow", "a.tsx", '<button className="hover:shadow-indigo-500/50">Go</button>')).toEqual(["hover:shadow-indigo-500/50"]);
  });

  test("placeholder people in stories and test dirs are skipped, testimonials are not", () => {
    const jsx = "export const A = () => <p>John Doe</p>;";
    expect(hits("placeholder-people", "src/Button.stories.tsx", jsx)).toEqual([]);
    expect(hits("placeholder-people", "src/__tests__/a.tsx", jsx)).toEqual([]);
    expect(hits("placeholder-people", "src/testimonials/Card.tsx", jsx)).toEqual(["John Doe"]);
  });

  test("repo-relative fixtures and __mocks__ paths count as demo", () => {
    const jsx = "export const A = () => <p>John Doe</p>;";
    expect(hits("placeholder-people", "fixtures/people.tsx", jsx)).toEqual([]);
    expect(hits("placeholder-people", "__mocks__/people.tsx", jsx)).toEqual([]);
    expect(hits("placeholder-people", "src/myfixtures/people.tsx", jsx)).toEqual(["John Doe"]);
  });

  test("every element rule skips source that is not JSX or TSX", () => {
    const text = '<div class="bg-gradient-to-r from-indigo-500 to-pink-500 shadow-indigo-500/50">🚀 John Doe · a · b</div>';
    for (const r of ui.rules) {
      expect(r.detect(loadText({ path: "a.ts", text })), r.id).toEqual([]);
      expect(r.detect({ kind: "source", path: "a.js", text, format: "plain", masked: text }), r.id).toEqual([]);
    }
  });

  test("cream and terracotta report both spans", () => {
    const css = "body { background: #F4F1EA; }\n.cta { color: #D97757; }\n";
    expect(hits("cream-terracotta", "a.css", css)).toEqual(["background: #F4F1EA", "color: #D97757"]);
  });

  test("a hue-only gradient from blue to indigo in CSS counts, grey stops do not", () => {
    expect(hits("purple-gradient", "a.css", ".a { background: linear-gradient(#3b82f6, #6366f1); }").length).toBe(1);
    expect(hits("purple-gradient", "a.css", ".a { background: linear-gradient(#6366f1, #ffffff, #111); }")).toEqual([]);
  });

  test("dot and dash text spans point at the source", () => {
    expect(hits("middle-dot-meta", "a.html", "<p>\n  a · b · c\n</p>")).toEqual(["a · b · c"]);
    expect(hits("spaced-dash-label", "a.html", "<p>NEW \u2014 fast</p>")).toEqual(["NEW \u2014 "]);
  });
});
