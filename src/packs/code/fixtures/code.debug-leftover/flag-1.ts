export function total(items: number[]): number {
  debugger;
  console.debug("items", items);
  console.log("[Cart] total called", items.length);
  console.log("here");
  return items.reduce((a, b) => a + b, 0);
}
