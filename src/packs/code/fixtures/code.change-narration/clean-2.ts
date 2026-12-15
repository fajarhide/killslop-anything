export interface WorkspaceFoldersChangeEvent {
  /**
   * Added workspace folders.
   */
  readonly added: string[];
}

export function merge(local: string[], remote: string[]): void {
  // Added for Hugo.
  const all = [...local, ...remote];
  // Fixed columns should be at least the regular column count
  const cols = Math.max(all.length, 80);
  // Renamed to Precision in v2.7.0. Check that we support both.
  // It might was just changed from symlink to file
  // Now we are ready to write the migration out to disk.
  console.info(cols);
}
