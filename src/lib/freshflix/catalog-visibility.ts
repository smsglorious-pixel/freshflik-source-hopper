/** Temporary owner-requested outage switch. Set false and rebuild summaries to restore the archive. */
export const MAASOKULUTIMBE_ONLY = true;

export function visibleMovieSources<T>(archived: readonly T[], imported: readonly T[], importedOnly = MAASOKULUTIMBE_ONLY): T[] {
  return importedOnly ? [...imported] : [...archived, ...imported];
}