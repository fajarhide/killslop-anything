// @ts-nocheck
export function parse(raw: string): number {
  // @ts-ignore
  const v = JSON.parse(raw) as any;
  return v.count;
}
