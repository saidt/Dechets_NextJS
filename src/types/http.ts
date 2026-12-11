import { DEFAULT_PAGE_SIZE } from "@/lib/consts";
import { Filter, ListResponse, NAV_REQUESTS, NavRequest, NavResult, Sort, TableState } from "@/lib/types";
import { addTableStateFilter } from "@/lib/lib";
import { NextRequest, NextResponse } from "next/server";

export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  ACCEPTED = 202,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
  SERVICE_UNAVAILABLE = 503,
}

export function httpListParams<T extends Record<string, any>>(
  searchParams: URLSearchParams,
  defaultSort:  Sort<T>
) : TableState<T> {
  const page = Number(searchParams.get("page") || 0);
  const pageSize = Number(searchParams.get("pageSize") || DEFAULT_PAGE_SIZE);
  const sort = JSON.parse(searchParams.get("sort") || JSON.stringify(defaultSort));
  const filter = JSON.parse(searchParams.get("filter") || "{}");
  const quickSearch = searchParams.get("quickSearch") || '';
  const permanentFilter = JSON.parse(searchParams.get("permanentFilter") || "{}");

  return { page, pageSize, sort, filter, quickSearch, permanentFilter }
}  

export async function httpList<T extends Record<string, any>>(
  rowsOperation: () => Promise<T[]>,
  countOperation: () => Promise<number>
): Promise<NextResponse> {
  var count : number
  var rows : T[]

  const fetchAll = async(): Promise<ListResponse> => {
    count = await countOperation()
    rows = await rowsOperation()
    return {rows, count}
  }
  
  const response = await fetchAll()
  //consoleInfo('httpList response:', response);
  return NextResponse.json({ data: response.rows, total: response.count });
}

export async function httpAction<T extends Record<string, any>>(
  operation: () => Promise<T>,
): Promise<NextResponse> {
  const response = await operation()
  //consoleInfo('httpAction response:', response);
  return NextResponse.json(response);
}

/**
 * Navigation branch of a record route's GET: with ?nav=first|prev|next|last|neighbours and
 * the list's state (sort, filter, permanentFilter, quickSearch), answers run()'s result;
 * without nav, returns null and the route reads the record as usual. A child route passes
 * the master filter built from the address (never taken from the request).
 */
export async function httpNav<T extends Record<string, any>>(
  request: NextRequest,
  defaultSort: Sort<T>,
  run: (nav: NavRequest, state: TableState<T>) => Promise<NavResult>,
  masterFilter?: Filter<T>
): Promise<NextResponse | null> {
  const nav = request.nextUrl.searchParams.get('nav');
  if (!nav) return null;
  if (!NAV_REQUESTS.includes(nav as NavRequest)) {
    return NextResponse.json({ error: `Invalid nav: ${nav}` }, { status: HttpStatus.BAD_REQUEST });
  }
  const state = httpListParams<T>(request.nextUrl.searchParams, defaultSort);
  const mergedState = masterFilter ? addTableStateFilter(state, masterFilter) : state;
  return NextResponse.json(await run(nav as NavRequest, mergedState));
}
