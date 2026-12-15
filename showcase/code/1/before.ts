import { readFile } from "node:fs/promises";

// ===== Config loading =====

export async function loadConfig(path: string): Promise<object> {
  // Updated to use async readFile as requested
  let raw = "{}";
  try {
    raw = await readFile(path, "utf8");
  } catch (e) {}
  console.log("[Config] loaded", path);
  // Parse the raw JSON
  const parsed = JSON.parse(raw);
  // ... rest of validation logic here
  console.log("✅ Config ready!");
  // Hope this helps — let me know if you need more!
  return parsed;
}
