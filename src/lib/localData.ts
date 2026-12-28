import { Column, columnFilterEntries, Filter, filterValueText, isExactFilter, Sort } from "./types";
import { formatValue } from "./number-utils";
import { DateStrToDate } from "./date-utils";
import { FilterExpr, FilterOperator, likeToRegExp, ParsedFilter, parseFilterExpression } from "./filterOperator";

// Safely get a (possibly nested, "a.b") property value
const resolvePath = (obj: unknown, path: string): unknown =>
  path.split('.').reduce<unknown>(
    (prev, curr) => (prev && typeof prev === 'object' ? (prev as Record<string, unknown>)[curr] : undefined),
    obj
  );

/** The text a table cell shows for a row: accessorFn if any, then the table's formatting. */
export function displayedValue<T extends object>(row: T, col: Column<T>): string {
  const raw = col.accessorFn ? col.accessorFn(row) : resolvePath(row, String(col.accessor));
  const { formatted } = formatValue(raw, col.meta?.decimals);
  return formatted === null || formatted === undefined ? '' : String(formatted);
}

// A date's day as YYYYMMDD, in local time like the displayed dates; null if not a date
const ISO_DATE = /^\d{4}-\d{2}-\d{2}/;
function dayNumber(raw: unknown): number | null {
  const date = raw instanceof Date ? raw : typeof raw === 'string' && ISO_DATE.test(raw) ? new Date(raw) : null;
  if (!date || isNaN(date.getTime())) return null;
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

function compare(a: number | string, b: number | string, op: FilterOperator): boolean {
  switch (op) {
  case '=':  return a === b;
  case '<>': return a !== b;
  case '>=': return a >= b;
  case '>':  return a > b;
  case '<=': return a <= b;
  case '<':  return a < b;
  }
}

/**
 * One column filter on one row, with the operators of server lists (filterOperator.ts):
 * - no operator: the displayed text contains the value (or matches it as "like" with %);
 * - with an operator: dates (DD/MM/YYYY) are compared by day, numbers (typeof number) as numbers, other
 *   values on the displayed text (case-insensitive); "<>" with % is "not like". Empty
 *   values never match an operator, as in SQL.
 */
function matchesFilter(raw: unknown, shown: string, { op, value }: ParsedFilter): boolean {
  const text = shown.toLowerCase();
  if (op === null) {
    return value.includes('%') ? likeToRegExp(value).test(shown.trim()) : text.includes(value.toLowerCase());
  }
  if (raw === null || raw === undefined || raw === '') return false;
  if (op === '<>' && value.includes('%')) { // not like
    return !likeToRegExp(value).test(shown.trim());
  }

  const rowDay = dayNumber(raw);
  if (rowDay !== null) {
    const wanted = DateStrToDate(value);
    if (isNaN(wanted.getTime())) return false;
    return compare(rowDay, wanted.getFullYear() * 10000 + (wanted.getMonth() + 1) * 100 + wanted.getDate(), op);
  }

  // Numbers by the variable's type: a string made of digits is compared as text
  const num = typeof raw === 'number' ? raw : NaN;
  const wantedNum = parseFloat(value);
  if (!isNaN(num) && !isNaN(wantedNum)) {
    return compare(num, wantedNum, op);
  }

  return compare(text.trim(), value.toLowerCase(), op);
}

/** One column filter expression (| or, & and, ! not, parentheses) on one row. */
function matchesExpression(raw: unknown, shown: string, expr: FilterExpr): boolean {
  if (expr.kind === 'term') return matchesFilter(raw, shown, expr.filter);
  if (expr.kind === 'not') {
    // As in SQL (server lists): an empty value matches neither the term nor its negation
    if (raw === null || raw === undefined || raw === '') return false;
    return !matchesExpression(raw, shown, expr.item);
  }
  return expr.kind === 'and'
    ? expr.items.every(item => matchesExpression(raw, shown, item))
    : expr.items.some(item => matchesExpression(raw, shown, item));
}

/** A row test for a filter: its columns (AND) and its "$or" alternatives; null when nothing filters. */
function filterTest<T extends object>(filter: Filter<T>, columns?: Column<T>[]): ((item: T) => boolean) | null {
  const tests: ((item: T) => boolean)[] = [];

  columnFilterEntries(filter).forEach(([field, value]) => {
    const key = String(field);
    const text = filterValueText(value);
    if (!text || !text.trim()) return;

    // { value, exactFilter: true } (permanentFilter): exact match on the raw value
    // (trimmed, case-insensitive, like SQL Server equality); operators not read
    if (isExactFilter(value)) {
      const wanted = text.trim().toLowerCase();
      tests.push(item => String(resolvePath(item, key) ?? "").trim().toLowerCase() === wanted);
      return;
    }

    const expr = parseFilterExpression(text);
    if (expr === null) return;
    const col = columns?.find(c => String(c.accessor) === key);
    tests.push(item => matchesExpression(
      resolvePath(item, key),
      col ? displayedValue(item, col) : String(resolvePath(item, key) ?? ""),
      expr
    ));
  });

  if (Array.isArray(filter.$or) && filter.$or.length > 0) {
    const alternatives = filter.$or.map(f => filterTest(f, columns));
    // An empty alternative matches everything: the OR then filters nothing
    if (alternatives.every(a => a !== null)) {
      tests.push(item => alternatives.some(test => test!(item)));
    }
  }

  return tests.length === 0 ? null : item => tests.every(test => test(item));
}

/**
 * In-memory filtering. With columns, column filters and the quick search compare with
 * what the table displays (accessorFn, date and number formatting), so what the user
 * types matches what they see. Column filters accept the server lists' operators and
 * expressions (matchesFilter, parseFilterExpression) and "$or" alternatives. Exact
 * filters (permanentFilter) compare with the raw value.
 */
export const applyFilter = <T extends object>(
  data: T[],
  filter: Filter<T>,
  quickSearch: string,
  columns?: Column<T>[]
): T[] => {
  let filteredData = [...data];

  // Global filter: the displayed values of the columns (or all raw values without columns)
  if (quickSearch) {
    const globalSearch = quickSearch.toLowerCase();
    filteredData = filteredData.filter(item =>
      columns && columns.length > 0
        ? columns.some(col => displayedValue(item, col).toLowerCase().includes(globalSearch))
        : Object.values(item).some(val => String(val).toLowerCase().includes(globalSearch))
    );
  }

  // Column filters
  const test = filterTest(filter, columns);
  return test === null ? filteredData : filteredData.filter(test);
}

/**
 * Order of two raw values, exactly as the < / > operators order them: numbers by value,
 * dates by time, strings by code point (ISO dates sort by date), null as 0. The cast only
 * tells TypeScript the values can be compared; JavaScript's comparison rules apply as before.
 */
function compareRaw(a: unknown, b: unknown): number {
  const x = a as number, y = b as number;
  return x < y ? -1 : x > y ? 1 : 0;
}

export const applySort = <T extends object>(
  data: T[],
  sort: Sort<T> | null,
): T[] => {
  const sortedData = [...data];


  // Sorting
  if (sort) {
    const { field, direction } = sort;
    sortedData.sort((a, b) => {
      const order = compareRaw(resolvePath(a, String(field)), resolvePath(b, String(field)));
      return direction === 'asc' ? order : -order;
    });
  }

  return sortedData
}

export const applyPagination = <T extends object>(
  data: T[],
  page: number,
  pageSize: number
): T[] => {
  const start = page * pageSize;
  const end = start + pageSize;
  const paginatedData = data.slice(start, end);
  return paginatedData
}