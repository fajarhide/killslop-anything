// Never reach for @ts-ignore here; narrow the type instead.
export function parse(raw: string): unknown {
  // @ts-expect-error the fixture is malformed on purpose
  const n: number = "x";
  const label = "cast it as any";
  return JSON.parse(raw) as unknown;
}
export { parse as any };
