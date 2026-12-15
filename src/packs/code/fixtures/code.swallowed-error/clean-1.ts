declare const cache: { fill(): void; flush(): void };
declare function fetchAll(): Promise<void>;
declare function log(e: unknown): void;

export function warm(): void {
  try {
    cache.fill();
  } catch (e) { /* best effort: the cache is optional */ }
  fetchAll().catch(() => {});
  try {
    cache.flush();
  } catch (e) {
    log(e);
  }
}
