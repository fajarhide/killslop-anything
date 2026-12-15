export function total(items: number[]): number {
  // As you can see, we sum the items here.
  // Hope this helps!
  return items.reduce((a, b) => a + b, 0);
}
