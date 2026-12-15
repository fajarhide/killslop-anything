type Debugger = { type: string };
export function pick(candidates: string[]) {
  const picks: { label: string, debugger?: Debugger }[] = candidates.map((c) => ({ label: c }));
  return picks;
}
