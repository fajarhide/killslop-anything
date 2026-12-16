import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { check } from "../../src/core/run";
import { score } from "../../src/core/score";
import { loadText } from "../../src/loaders/text";
import { ui } from "../../src/packs/ui";
import { CLUSTER_MIN } from "../../src/packs/ui/cluster";

const DIR = join(import.meta.dir, "../../src/packs/ui/fixtures/ui.cluster");
const fixture = (file: string) => loadText({ path: file, text: readFileSync(join(DIR, file), "utf8") });
const ids = (path: string, text: string) => {
  const found = check(loadText({ path, text }), [ui]);
  return { found, rules: [...new Set(found.filter((f) => f.ruleId !== "ui.cluster").map((f) => f.ruleId))].sort(), cluster: found.filter((f) => f.ruleId === "ui.cluster") };
};

describe("ui.cluster", () => {
  test("CLUSTER_MIN is 4", () => expect(CLUSTER_MIN).toBe(4));

  test("flag-1 lists every contributor with its line and scores 20 per distinct rule", () => {
    const input = fixture("flag-1.tsx");
    const found = check(input, [ui]);
    const cluster = found.filter((f) => f.ruleId === "ui.cluster");
    expect(cluster.length).toBe(1);
    const c = cluster[0]!;
    expect(c.severity).toBe("warn");
    const rules = [...new Set(c.contributors!.map((x) => x.ruleId))].sort();
    expect(rules).toEqual(["ui.arrow-buttons", "ui.gradient-text", "ui.hero-pill", "ui.icon-card-grid", "ui.purple-gradient"]);
    expect(c.contributors).toContainEqual({ ruleId: "ui.hero-pill", line: 7 });
    expect(c.contributors).toContainEqual({ ruleId: "ui.icon-card-grid", line: 14 });
    expect(c.message).toBe("5 generic UI patterns in one file: ui.purple-gradient@6, ui.hero-pill@7, ui.gradient-text@8, ui.arrow-buttons@9, ui.icon-card-grid@14");
    // The span is the first strong contributor: the purple gradient on line 6.
    expect(c.location.kind === "text" && c.location.line).toBe(6);
    expect(score(found, input, "ui")).toBe(Math.min(100, 20 * rules.length));
  });

  test("three distinct info rules stay below the cluster", () => {
    const r = ids("clean-1.tsx", readFileSync(join(DIR, "clean-1.tsx"), "utf8"));
    expect(r.rules.length).toBe(3);
    expect(r.cluster).toEqual([]);
  });

  test("four distinct rules with no strong one stay below the cluster", () => {
    const r = ids("clean-2.html", readFileSync(join(DIR, "clean-2.html"), "utf8"));
    expect(r.rules).toEqual(["ui.eyebrow-caps", "ui.hero-pill", "ui.icon-card-grid", "ui.stat-banner"]);
    expect(r.cluster).toEqual([]);
  });

  test("a stock page with a Tailwind coloured shadow, a features grid, a glass navbar and a stats row is not a cluster", () => {
    const input = fixture("clean-3.html");
    const r = ids("clean-3.html", input.text);
    // The single glass navbar is below ui.glass-stack's three panels, so three rules fire.
    expect(r.rules).toEqual(["ui.glow-shadow", "ui.icon-card-grid", "ui.stat-banner"]);
    expect(r.cluster).toEqual([]);
    expect(score(r.found, input, "ui")).toBe(0);
  });

  test("a zero-offset glow is strong, a colour shadow class is not", () => {
    const base = readFileSync(join(DIR, "clean-2.html"), "utf8");
    expect(ids("a.html", `${base}<button class="shadow-lg shadow-cyan-500/50">Go</button>\n`).cluster).toEqual([]);
    expect(ids("a.html", `${base}<button style="box-shadow: 0 0 24px rgba(99, 102, 241, 0.5)">Go</button>\n`).cluster.length).toBe(1);
    expect(ids("a.tsx", `export const A = () => (<>${base.replace(/class=/g, "className=")}<b className="shadow-[0_0_40px_rgba(168,85,247,0.6)]">Go</b></>);\n`).cluster.length).toBe(1);
  });
});
