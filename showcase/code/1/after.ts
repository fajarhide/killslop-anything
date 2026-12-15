import { readFile } from "node:fs/promises";

export async function loadConfig(path: string): Promise<object> {
  let raw = "{}";
  try {
    raw = await readFile(path, "utf8");
  } catch (e) {
    // A missing config file means defaults; any other error is real.
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
  }
  const parsed = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error(`${path}: expected a JSON object`);
  }
  return parsed;
}
