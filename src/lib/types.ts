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

export type Filter<T> = Partial<Record<keyof T, FilterValue>>;

/** The text of a filter value, whatever its form. */
export function filterValueText(v: FilterValue | null | undefined): string {
  return v === null || v === undefined ? '' : typeof v === 'string' ? v : String(v.value ?? '');
}

/** The filter without its empty fields (blank or spaces only): what a saved filter keeps. */
export function filledFilter<T>(filter: Filter<T>): Filter<T> {
  return Object.fromEntries(
    Object.entries(filter).filter(([, v]) => filterValueText(v as FilterValue).trim() !== '')
  ) as Filter<T>;
}

/** True for an exact-match filter value ({ value, exactFilter: true }). */
export function isExactFilter(v: FilterValue | null | undefined): boolean {
  return typeof v === 'object' && v !== null && v.exactFilter === true;
}

export interface TableState<T extends object> {
  page: number;
  pageSize: number;
  sort: Sort<T> | null;
  filter: Filter<T>;
  quickSearch: string;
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