import { Filter, TableState } from "./types";

export function isObjectEmpty(obj: object): boolean {
  return Object.keys(obj).length === 0;
}

export function removeEmptyValues<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== "")
  ) as Partial<T>;
}

export function getObjectDifferences<T extends object>(
  obj1: T,
  obj2: T
): Partial<T> {
  const diff: Partial<T> = {};

  // Check all keys in obj2 (new/modified values)
  for (const key in obj2) {
    if (obj2.hasOwnProperty(key)) {
      // Key doesn't exist in obj1
      if (!(key in obj1)) {
        diff[key] = obj2[key];
      }
      // Both are objects, recurse - but include the whole object if any nested value differs
      else if (
        typeof obj1[key] === 'object' &&
        typeof obj2[key] === 'object' &&
        obj1[key] !== null &&
        obj2[key] !== null &&
        !Array.isArray(obj1[key]) &&
        !Array.isArray(obj2[key])
      ) {
        const nestedDiff = getObjectDifferences(obj1[key] as object, obj2[key] as object);
        if (Object.keys(nestedDiff).length > 0) {
          diff[key] = obj2[key]; // Include the entire nested object
        }
      }
      // Values are different
      else if (obj1[key] !== obj2[key]) {
        diff[key] = obj2[key];
      }
    }
  }
  return diff;
}

/**
 * True for arrays and plain objects ({...}, rows, nested relations): the helpers below walk
 * into those only. A Date, Buffer or other class instance has no own fields to walk and is
 * kept as it is (walking into a Date used to turn it into {}).
 */
function isPlainObjectOrArray(value: unknown): value is object {
  if (Array.isArray(value)) return true;
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function emptyStringsToNull<T>(obj: T): T {
  if (!isPlainObjectOrArray(obj)) {
    return obj; // Primitives, null/undefined, dates and other objects as they are
  }

  if (Array.isArray(obj)) {
    // If it's an array, recursively process each element
    return obj.map(item => emptyStringsToNull(item)) as T;
  }

  // If it's a plain object, iterate over its properties
  const newObj: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj) as [string, unknown][]) {
    if (typeof value === 'string' && value === '') {
      newObj[key] = null; // Replace empty string with null
    } else if (isPlainObjectOrArray(value)) {
      newObj[key] = emptyStringsToNull(value); // Recursively process nested objects
    } else {
      newObj[key] = value; // Keep other values (dates included) as they are
    }
  }
  return newObj as T;
}

export function trimStrings<T>(obj: T): T {
  if (!isPlainObjectOrArray(obj)) {
    return obj; // Primitives, null/undefined, dates and other objects as they are
  }

  if (Array.isArray(obj)) {
    // If it's an array, recursively process each element
    return obj.map(item => trimStrings(item)) as T;
  }

  // If it's a plain object, iterate over its properties
  const newObj: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj) as [string, unknown][]) {
    if (typeof value === 'string' && value !== '') {
      newObj[key] = value.trim(); // Trim string
    } else if (isPlainObjectOrArray(value)) {
      newObj[key] = trimStrings(value); // Recursively process nested objects
    } else {
      newObj[key] = value; // Keep other values (dates included) as they are
    }
  }
  return newObj as T;
}

export function uniqueId(prefix = '') : string {
  return prefix + crypto.randomUUID();
}

export function addTableStateFilter<T extends object>(
  tableState: TableState<T>,
  otherFilter?: Filter<T>
) : TableState<T> {
  const cleanFilter : Filter<T> =  removeEmptyValues(tableState.filter)
  const mergedFilter = { ...cleanFilter, ...otherFilter };
  //consoleInfo('addTableStateFilter mergedFilter: ', mergedFilter)
  const mergedTableState: TableState<T> = {
    page: tableState.page,
    pageSize: tableState.pageSize,
    sort: tableState.sort,
    filter: mergedFilter,
    quickSearch: tableState.quickSearch,
    permanentFilter: tableState.permanentFilter
  }
  return mergedTableState
}

export function getCookie(name: string) {
  const cookieString = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));

  return cookieString ? cookieString.split("=")[1] : null;
}

export function isDevMode() {
  return process.env.NODE_ENV === "development"
}