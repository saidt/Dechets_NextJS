/**
 * Ids in addresses (pages and API routes). Codes are text and can hold any character:
 * '/', '#', '%', spaces, accents...
 *
 * - idToUrl: the id as one path segment. Trailing spaces are removed first: SQL Server
 *   returns char / padded varchar codes with them ('AMIRI          ') but ignores them when
 *   comparing, so 'AMIRI' finds the same row and gives a clean address. Leading spaces are kept.
 * - idFromUrl: the id read from a page address. useParams() leaves it encoded (A%2FB), unlike
 *   the API routes' params, which Next.js decodes.
 */
export function idToUrl(id: string | number | null | undefined): string {
  return encodeURIComponent(String(id ?? '').trimEnd());
}

export function idFromUrl(segment: string): string {
  try {
    return decodeURIComponent(segment);
  }
  catch {
    return segment; // not valid %-encoding: kept as it is
  }
}
