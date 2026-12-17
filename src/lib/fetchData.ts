import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/apiFetch";
import { removeEmptyValues } from "./lib";
import { TableState } from "./types";
import { Scalar_Function_Param_Type, Stored_Proc_Param_Type } from "@/types/sp";
import { MAX_ALL_DATA_SIZE } from "./consts";
//import { consoleInfo } from "./clientFileLog";

/**
 * The API answer as a NextResponse with the same status, so callers can rely on
 * response.ok / getResponseData. A body that is not JSON (an error page) becomes
 * { error: "<status> <statusText>" }, so lists show a message instead of failing on it.
 */
async function forwardJson(response: Response): Promise<NextResponse> {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return NextResponse.json(await response.json(), { status: response.status });
  }
  const error = `${response.status} ${response.statusText}`.trim() || "Réponse invalide du serveur";
  return NextResponse.json({ error }, { status: response.ok ? 500 : response.status });
}

export async function fetchData<T extends Record<string, any>>(url: string, tableState: TableState<T>): Promise<NextResponse> {
  //consoleInfo('fetchData fetchData tableState: ', tableState)
  const { page, pageSize, sort, filter, quickSearch, permanentFilter } = tableState;

  const cleanFilter = removeEmptyValues(filter)

  const urlParams = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    sort: JSON.stringify(sort),
    filter: JSON.stringify(cleanFilter),
    quickSearch
  });
  // The screen's fixed filter, sent apart from the user's filters (applied with AND)
  const cleanPermanentFilter = removeEmptyValues(permanentFilter ?? {})
  if (Object.keys(cleanPermanentFilter).length > 0) {
    urlParams.set('permanentFilter', JSON.stringify(cleanPermanentFilter));
  }

  //consoleInfo('fetchData fetchData urlParams: ', urlParams)

  const response = await apiFetch(`${url}?${urlParams.toString()}`);
  return forwardJson(response);
};

export async function fetchAllData<T extends Record<string, any>>(url: string, tableState: TableState<T>): Promise<NextResponse> {
  const allDataTableSate: TableState<T> = {
    page: 0,
    pageSize: MAX_ALL_DATA_SIZE,
    sort: tableState.sort,
    filter: tableState.filter,
    quickSearch: tableState.quickSearch,
    permanentFilter: tableState.permanentFilter
  }
  return await fetchData<T>(url, allDataTableSate)
}

export async function fetchStoredProc(spName: string, params: Stored_Proc_Param_Type[]): Promise<NextResponse> {
  const response  = await apiFetch(`/api/protected/sp/exec`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ spName, params }),
  });
  return forwardJson(response);
}

export async function storedProcParams(spName: string): Promise<NextResponse> {
  const response  = await apiFetch(`/api/protected/sp/param?spName=${spName}`, {});
  return forwardJson(response);
}

export async function fetchScalarFunction(sfName: string, params: Scalar_Function_Param_Type[]): Promise<NextResponse> {
  const jsonParams = JSON.stringify(params)
  const response  = await apiFetch(`/api/protected/sf/exec?sfName=${sfName}&params=${jsonParams}`, {});
  return forwardJson(response);
}