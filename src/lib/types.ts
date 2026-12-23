import { AlertColor } from '@mui/material/Alert';

export type SortDirection = 'asc' | 'desc';

export interface Sort<T extends object> {
  field: keyof T;
  direction: SortDirection;
}

/**
 * A filter value: a plain string is a 'contains' search (what users type in column
 * filters; exactFilter defaults to false). The object form with exactFilter: true is an
 * exact match, for masterFilter (parent of a child list) and permanentFilter only.
 */
export type FilterValue = string | { value: string; exactFilter?: boolean };

/**
 * Column filters, combined with AND. "$or" holds alternative filters (OR between them,
 * each one AND of its columns): {"$or":[{"code":"=CM"},{"designation":"%longueur%"}]}.
 * A saved filter may also be a list of filters, read as "$or" (normalizeFilter).
 */
export type Filter<T> = Partial<Record<keyof T, FilterValue>> & { $or?: Filter<T>[] };

/** Key of the alternative filters in a Filter. */
export const OR_FILTER_KEY = '$or';

/** The column entries of a filter (without "$or"). */
export function columnFilterEntries<T>(filter: Filter<T>): [keyof T, FilterValue][] {
  return (Object.entries(filter) as [string, unknown][])
    .filter(([key]) => key !== OR_FILTER_KEY)
    .map(([key, v]) => [key as keyof T, v as FilterValue]);
}

/** The alternatives of a filter ("$or"), each cleaned; empty ones dropped. */
function orAlternatives<T>(filter: Filter<T>): Filter<T>[] {
  return Array.isArray(filter.$or)
    ? filter.$or.map(f => filledFilter(f)).filter(f => Object.keys(f).length > 0)
    : [];
}

/**
 * A filter as read from a saved filter: a list of filters becomes {"$or": list};
 * anything that is not an object gives no filter.
 */
export function normalizeFilter<T>(filter: unknown): Filter<T> {
  if (Array.isArray(filter)) return { $or: filter.filter(f => f && typeof f === 'object') } as Filter<T>;
  return filter && typeof filter === 'object' ? filter as Filter<T> : {};
}

/** The text of a filter value, whatever its form. */
export function filterValueText(v: FilterValue | null | undefined): string {
  return v === null || v === undefined ? '' : typeof v === 'string' ? v : String(v.value ?? '');
}

/** The filter without its empty fields (blank or spaces only): what a saved filter keeps. */
export function filledFilter<T>(filter: Filter<T>): Filter<T> {
  const result = Object.fromEntries(
    columnFilterEntries(filter).filter(([, v]) => filterValueText(v).trim() !== '')
  ) as Filter<T>;
  const alternatives = orAlternatives(filter);
  if (alternatives.length > 0) result.$or = alternatives;
  return result;
}

/** True for an exact-match filter value ({ value, exactFilter: true }). */
export function isExactFilter(v: FilterValue | null | undefined): boolean {
  return typeof v === 'object' && v !== null && v.exactFilter === true;
}

/** Record navigation from a show page, through the list it was opened from. */
export type NavDirection = 'first' | 'prev' | 'next' | 'last';
/** A navigation request: a direction, or 'neighbours' (the records around the current one). */
export type NavRequest = NavDirection | 'neighbours';
export const NAV_REQUESTS: NavRequest[] = ['first', 'prev', 'next', 'last', 'neighbours'];
/** { id } for a direction, { prev, next } for 'neighbours' (null: no record). */
export type NavResult =
  | { id: number | string | null }
  | { prev: number | string | null; next: number | string | null };

export interface TableState<T extends object> {
  page: number;
  pageSize: number;
  sort: Sort<T> | null;
  filter: Filter<T>;
  quickSearch: string;
  // Fixed by the screen: never edited by the user, nor saved with the list's state.
  permanentFilter?: Filter<T>;
}

export interface PaginatedResponse<T extends object> {
  data: T[];
  total: number;
}

export type OrderBy = {
  [key: string]: 'asc' | 'desc' | OrderBy;
};

export interface PrismaQuery {
  skip?: number;
  take?: number;
  orderBy?: OrderBy[];
  where?: any;
}

export interface Column<T extends object> {
  accessor: keyof T;
  header: string;
  width: number;
  accessorFn?: (row: T) => string | number | Date;
  meta: {
    isPrimaryKey?: true | false;
    // Unique within the list (Prisma @@unique, e.g. a line's code within its parent): bold on
    // phone cards when the primary key isn't one of the card's fields
    isUniqueKey?: true;
    align?: 'left' | 'right' | 'center' | 'justify';
    decimals?: number; 
    // Reports (PDF), required on every column: printed = false leaves the column
    // out (child ids); printWidth is its width on paper (usually = width)
    printed: boolean;
    printWidth?: number;
  };
}

export interface Notification {
  id: number;
  message: string;
  severity: AlertColor;
}

export interface ListResponse<T = unknown> {
  rows: T[];
  count: number;
}

export type Mode = "Browse" | "Create" | "Edit";

// Cm : Custom
export interface CmListProps<T extends object> {
  isModalList: boolean;
  initialFilter?: Filter<T>;
  permanentFilter?: Filter<T>;
  onRowClick? : (item: T) => void;
}