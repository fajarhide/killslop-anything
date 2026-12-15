declare function load(path: string): string;

export function read(path: string): string | undefined {
  try {
    return load(path);
  } catch (e) {}
  try {
    return load(path + ".bak");
  } catch {
  }
}
