import { consoleWarn } from "./consoleLog";
import { DateStrToDate } from "./date-utils";
import { FilterExpr, FilterOperator, ParsedFilter, parseFilterExpression } from "./filterOperator";
import { columnFilterEntries, Filter, filterValueText, isExactFilter, NavDirection, NavRequest, NavResult, OrderBy, PrismaQuery, SortDirection, TableState } from "./types";

export enum PrismaFieldType {
  STRING,
  NUMBER,
  DATE,
  BOOLEAN,
}

export type PrismaSchema<T> = {
  [K in keyof T]?: PrismaFieldType;
};

function inferSchema<T extends object>(typeSource: T): PrismaSchema<T> {
    const schema: PrismaSchema<T> = {};
    (Object.keys(typeSource) as Array<keyof T>).forEach(key => {
        const value = typeSource[key];

        if (value instanceof Date) { // Handles Date objects directly
            schema[key] = PrismaFieldType.DATE;
        } else if (typeof value === 'number') {
            schema[key] = PrismaFieldType.NUMBER;
        } else if (typeof value === 'boolean') {
            schema[key] = PrismaFieldType.BOOLEAN;
        } else if (typeof value === 'string') {
            // Heuristic for date strings, in case the source object uses them
            if (/^\d{4}-\d{2}-\d{2}/.test(value) && !isNaN(new Date(value).getTime())) {
                schema[key] = PrismaFieldType.DATE;
            } else {
                schema[key] = PrismaFieldType.STRING;
            }
        } else {
            // Default for null, undefined, or other object types to allow basic text search
            schema[key] = PrismaFieldType.STRING;
        }
    });
    return schema;
}

const PRISMA_OPERATOR: Record<Exclude<FilterOperator, '='>, string> = {
  '>=': 'gte', '<=': 'lte', '>': 'gt', '<': 'lt', '<>': 'not',
};

/**
 * Text "like": % is a wildcard. "AB%" starts with, "%AB" ends with, "%AB%" contains;
 * with % inside ("A%B%C"), the start, end and middle parts are each required
 * (their order in the middle is not checked).
 */
function likeClause(key: string, pattern: string): object | null {
  const parts = pattern.split('%');
  const conditions: object[] = [];
  const first = parts[0];
  const last = parts[parts.length - 1];
  if (first) conditions.push({ [key]: { startsWith: first } });
  if (last && parts.length > 1) conditions.push({ [key]: { endsWith: last } });
  parts.slice(1, -1).filter(Boolean).forEach(middle => conditions.push({ [key]: { contains: middle } }));
  if (conditions.length === 0) return null; // only % : no filter
  return conditions.length === 1 ? conditions[0] : { AND: conditions };
}

/**
 * The Prisma where clause for one column filter.
 * - No operator: text contains (or like when it has %), number equals, date = that day.
 * - "=X", "<>X", ">=X", "<=X", ">X", "<X": compared with X. Dates are compared by day
 *   (DD/MM/YYYY): ">=01/10/2026" from that day on, "<01/10/2026" before it, "<>" not that day.
 * - "<>X%" on text: not like.
 * Returns null when the value can't be read for the column's type (no filter).
 */
function columnFilterClause(key: string, fieldType: PrismaFieldType | undefined, { op, value }: ParsedFilter): object | null {
  if (value === '') return null;

  switch (fieldType) {
  case PrismaFieldType.NUMBER: {
    const num = parseFloat(value);
    if (isNaN(num)) return null;
    if (op === null || op === '=') return { [key]: { equals: num } };
    return { [key]: { [PRISMA_OPERATOR[op]]: num } };
  }

  case PrismaFieldType.DATE: {
    const date = DateStrToDate(value);
    if (isNaN(date.getTime())) return null;
    const dayStart = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const nextDay = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + 1));
    switch (op) {
    case '>=': return { [key]: { gte: dayStart } };
    case '>':  return { [key]: { gte: nextDay } };
    case '<=': return { [key]: { lt: nextDay } };
    case '<':  return { [key]: { lt: dayStart } };
    case '<>': return { OR: [{ [key]: { lt: dayStart } }, { [key]: { gte: nextDay } }] };
    default:   return { [key]: { gte: dayStart, lt: nextDay } }; // that day
    }
  }

  case PrismaFieldType.BOOLEAN: {
    const lower = value.toLowerCase();
    if (!['true', 'false', '1', '0', 'yes', 'no'].includes(lower)) return null;
    const bool = ['true', '1', 'yes'].includes(lower);
    return op === '<>' ? { [key]: { not: bool } } : { [key]: { equals: bool } };
  }

  default: // STRING and unknown types
    if (op === null) return value.includes('%') ? likeClause(key, value) : { [key]: { contains: value } };
    if (op === '<>' && value.includes('%')) { // not like
      const like = likeClause(key, value);
      return like === null ? null : { NOT: like };
    }
    if (op === '=') return { [key]: { equals: value } };
    return { [key]: { [PRISMA_OPERATOR[op]]: value } };
  }
}

/** The Prisma where clause of a column filter expression (| or, & and, ! not, parentheses). */
function expressionClause(key: string, fieldType: PrismaFieldType | undefined, expr: FilterExpr): object | null {
  if (expr.kind === 'term') return columnFilterClause(key, fieldType, expr.filter);
  if (expr.kind === 'not') {
    // SQL NOT: rows whose value is NULL match neither the term nor its negation
    const negated = expressionClause(key, fieldType, expr.item);
    return negated === null ? null : { NOT: negated };
  }
  const clauses = expr.items
    .map(item => expressionClause(key, fieldType, item))
    .filter((c): c is object => c !== null);
  if (clauses.length === 0) return null;
  if (clauses.length === 1) return clauses[0];
  return expr.kind === 'and' ? { AND: clauses } : { OR: clauses };
}

/**
 * The Prisma where clause of a filter: its columns combined with AND, and its "$or"
 * alternatives (each one a filter) combined with OR. Null when nothing filters.
 */
function filterClause<T>(filter: Filter<T>, schema: PrismaSchema<T>): object | null {
  const clauses: object[] = columnFilterEntries(filter)
    .map(([key, value]) => {
      const text = filterValueText(value);
      if (text.trim() === '') return null;
      // { value, exactFilter: true }: exact match, operators not read
      if (isExactFilter(value)) return columnFilterClause(String(key), schema[key], { op: '=', value: text });
      const expr = parseFilterExpression(text);
      return expr === null ? null : expressionClause(String(key), schema[key], expr);
    })
    .filter((c): c is object => c !== null);

  if (Array.isArray(filter.$or)) {
    const alternatives = filter.$or.map(f => filterClause(f, schema));
    // An empty alternative matches everything: the OR then filters nothing
    if (alternatives.length > 0 && alternatives.every(a => a !== null)) {
      clauses.push(alternatives.length === 1 ? alternatives[0]! : { OR: alternatives });
    }
  }

  if (clauses.length === 0) return null;
  return clauses.length === 1 ? clauses[0] : { AND: clauses };
}

export function tableStateToPrismaQuery<T extends object>(
  state: TableState<T>,
  typeSource: T,
  globalSearchFields: (keyof T)[],
  // When given, rows with the same sort value are ordered by this id: a stable order for
  // paging, and the same order as the show pages' navigation (navigationQuery).
  idField?: keyof T
): PrismaQuery {
  const { page, pageSize, sort, filter, quickSearch, permanentFilter } = state;

  // 1. Derive the schema from the type source object at runtime
  const schema = inferSchema(typeSource);
  
  // 1b. Validate globalSearchFields (runtime check for development convenience)
  globalSearchFields.forEach(field => {
    if (!(field in typeSource)) {
      consoleWarn(`[prismaUtils] The field "${String(field)}" provided in globalSearchFields does not exist on the type source object.`);
    }
  });

  // 2. Pagination
  const queryArgs: PrismaQuery = {
    skip: page * pageSize,
    take: pageSize,
  };

  // 3. Sorting
  if (sort) {
    const buildOrderBy = (field:  keyof T, direction: SortDirection) : OrderBy => {
      if (String(field).includes(".")) {
        const [relation, nestedField] = String(field).split(".");
        return {
          [relation]: {
            [nestedField]: direction
          }
        };
      }
      return { [field]: direction };
    };

    queryArgs.orderBy = [buildOrderBy(sort.field, sort.direction)];
  }
  if (idField !== undefined && (!sort || sort.field !== idField)) {
    queryArgs.orderBy = [...(queryArgs.orderBy ?? []), { [idField as string]: sort?.direction ?? 'asc' }];
  }

  // 4. Filtering
  const allWhereClauses: any[] = [];

  // 4a. Column filters: expressions (filterOperator.ts) and "$or" alternatives
  const columnClause = filterClause(filter, schema);
  if (columnClause !== null) {
      allWhereClauses.push(columnClause);
  }

  // 4a'. The screen's fixed filter, AND the user's column filters
  const permanentClause = permanentFilter ? filterClause(permanentFilter, schema) : null;
  if (permanentClause !== null) {
      allWhereClauses.push(permanentClause);
  }

  // 4b. Global filter
  if (quickSearch && globalSearchFields.length > 0) {
    const quickSearchORClauses = globalSearchFields
        .map(field => {
            const fieldType = schema[field];
            switch (fieldType) {
                case PrismaFieldType.STRING:
                    return { [field as string]: { contains: quickSearch } };
                case PrismaFieldType.NUMBER:
                    const numValue = parseFloat(quickSearch);
                    return isNaN(numValue) ? null : { [field as string]: { equals: numValue } };
                default:
                    // Don't search non-string/number fields (like dates) with a global text filter
                    return null;
            }
        })
        .filter(c => c !== null); 

    if(quickSearchORClauses.length > 0) {
        allWhereClauses.push({ OR: quickSearchORClauses });
    }
  }

  // 4c. Combine all top-level clauses with AND
  if (allWhereClauses.length > 0) {
    queryArgs.where = allWhereClauses.length === 1 ? allWhereClauses[0] : { AND: allWhereClauses };
  }

  return queryArgs;
}

/**
 * Prisma where and orderBy of the record that comes before or after the current one, in the
 * list's order (sort column, then idField) and with the list's filters (column filters,
 * permanentFilter, quick search, and the masterFilter merged by a child route).
 * current holds the current record's id and sort value; null for first and last.
 * A "seek" query: it starts from the current record's values, so records added, changed or
 * deleted since the list was loaded are taken into account.
 * sortNullable: the sort column accepts NULL. When it doesn't, no "IS NULL" branch is added:
 * Prisma refuses { column: null } on a required column ("Argument raison_sociale is missing").
 */
export function navigationQuery<T extends object>(
  state: TableState<T>,
  typeSource: T,
  quickSearchColumns: (keyof T)[],
  idField: keyof T,
  current: Record<string, any> | null,
  dir: NavDirection,
  sortNullable = true
): { where: any; orderBy: OrderBy[] } {
  const { where } = tableStateToPrismaQuery(state, typeSource, quickSearchColumns);
  const idName = String(idField);
  const sortField = state.sort ? String(state.sort.field) : undefined;
  const asc = (state.sort?.direction ?? 'asc') === 'asc';
  const forward = dir === 'next' || dir === 'first';
  // The order in which to read: the list's order going forward, the reverse going back
  const readDir: SortDirection = forward === asc ? 'asc' : 'desc';
  const orderBy: OrderBy[] = [
    ...(sortField && sortField !== idName ? [{ [sortField]: readDir }] : []),
    { [idName]: readDir },
  ];

  if (dir === 'first' || dir === 'last' || !current) {
    return { where, orderBy };
  }

  const after = readDir === 'asc' ? 'gt' : 'lt';    // "after the current one" in reading order
  const id = current[idName];
  let seek: object;

  if (!sortField || sortField === idName) {
    seek = { [idName]: { [after]: id } };
  }
  else {
    const value = current[sortField];
    const nullsFirst = readDir === 'asc';            // SQL Server: NULLs first in ASC, last in DESC
    if (sortNullable && (value === null || value === undefined)) {
      seek = nullsFirst
        ? { OR: [{ [sortField]: null, [idName]: { [after]: id } }, { NOT: { [sortField]: null } }] }
        : { [sortField]: null, [idName]: { [after]: id } };
    }
    else {
      seek = {
        OR: [
          { [sortField]: { [after]: value } },
          { [sortField]: value, [idName]: { [after]: id } },
          ...(nullsFirst || !sortNullable ? [] : [{ [sortField]: null }]),
        ],
      };
    }
  }
  return { where: where ? { AND: [where, seek] } : seek, orderBy };
}

// "Model.column" → the column accepts NULL. Filled once per column, on the first navigation.
const nullableColumns = new Map<string, boolean>();

/**
 * Whether a column of the model accepts NULL. Prisma 7 no longer gives this at run time
 * (its data model has only name, kind and type), so ask Prisma itself: it refuses
 * { column: null } on a required column, before reaching the database.
 */
async function isNullableColumn(delegate: any, field: string): Promise<boolean> {
  const key = `${String(delegate?.$name ?? delegate?.name ?? '')}.${field}`;
  const known = nullableColumns.get(key);
  if (known !== undefined) return known;
  let nullable: boolean;
  try {
    await delegate.findFirst({ where: { [field]: null }, select: { [field]: true } });
    nullable = true;
  }
  catch (error: unknown) {
    if ((error as { name?: string })?.name !== 'PrismaClientValidationError') throw error;
    nullable = false;
  }
  nullableColumns.set(key, nullable);
  return nullable;
}

/**
 * Id of the record to show after a navigation button, or null: no record in that direction,
 * or the current record was deleted. delegate is the Prisma model (prisma.sortie_Dechet…).
 */
export async function navigateId<T extends object>(
  delegate: any,
  idField: keyof T,
  currentId: number | string,
  dir: NavDirection,
  state: TableState<T>,
  typeSource: T,
  quickSearchColumns: (keyof T)[]
): Promise<number | string | null> {
  if (!['first', 'prev', 'next', 'last'].includes(dir)) {
    throw new Error(`Invalid navigation direction: ${dir}`);
  }
  const idName = String(idField);
  const sortField = state.sort ? String(state.sort.field) : undefined;

  let current: Record<string, any> | null = null;
  if (dir === 'prev' || dir === 'next') {
    // findFirst, not findUnique: Prisma groups findUnique calls made together ('neighbours'
    // asks prev and next at once) and matches the rows to them by an exact JavaScript compare,
    // so a code stored with trailing spaces ('AMIRI     ') was not found. SQL ignores them.
    current = await delegate.findFirst({
      where: { [idName]: currentId },
      select: { [idName]: true, ...(sortField ? { [sortField]: true } : {}) },
    });
    if (!current) return null;
  }
  // Only prev / next compare with the current value (and may need an "IS NULL" branch)
  const sortNullable = current && sortField && sortField !== idName
    ? await isNullableColumn(delegate, sortField)
    : true;
  const { where, orderBy } = navigationQuery(state, typeSource, quickSearchColumns, idField, current, dir, sortNullable);
  const row = await delegate.findFirst({ where, orderBy, select: { [idName]: true } });
  return row ? row[idName] : null;
}

/**
 * Ids of the records just before and just after the current one in the list (null: none),
 * so the show page can disable First / Previous or Next / Last.
 */
export async function navigateNeighbours<T extends object>(
  delegate: any,
  idField: keyof T,
  currentId: number | string,
  state: TableState<T>,
  typeSource: T,
  quickSearchColumns: (keyof T)[]
): Promise<{ prev: number | string | null, next: number | string | null }> {
  const [prev, next] = await Promise.all([
    navigateId(delegate, idField, currentId, 'prev', state, typeSource, quickSearchColumns),
    navigateId(delegate, idField, currentId, 'next', state, typeSource, quickSearchColumns),
  ]);
  return { prev, next };
}

/**
 * Answer to a navigation request of a show page: { id } of the record to show for a
 * direction, { prev, next } for 'neighbours'. Used by every entity's nav_<Entity> (db-data).
 */
export async function navigate<T extends object>(
  delegate: any,
  idField: keyof T,
  currentId: number | string,
  nav: NavRequest,
  state: TableState<T>,
  typeSource: T,
  quickSearchColumns: (keyof T)[]
): Promise<NavResult> {
  if (nav === 'neighbours') {
    return navigateNeighbours(delegate, idField, currentId, state, typeSource, quickSearchColumns);
  }
  return { id: await navigateId(delegate, idField, currentId, nav, state, typeSource, quickSearchColumns) };
}
