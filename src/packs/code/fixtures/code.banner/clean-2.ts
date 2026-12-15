/**
 * Parses a front matter block.
 *
 * ---
 * title: x
 * ---
 */
export function parse(s: string) {
  return s.split("---"); // keep empty parts
}
