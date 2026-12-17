import { LOG_FETCH_URL, Log_Type } from "@/types/log-db";
import { apiFetch } from "@/lib/apiFetch";
import { TableState } from "@/lib/types";
import { fetchAllData, fetchData } from "@/lib/fetchData";
import { NextResponse } from "next/server";

export async function fetch_Log_List(
  tableState: TableState<Log_Type>,
): Promise<NextResponse> {
  return await fetchData<Log_Type>(LOG_FETCH_URL, tableState);
}

export async function fetch_All_Log_List(
  tableState: TableState<Log_Type>,
): Promise<NextResponse> {
  return await fetchAllData<Log_Type>(LOG_FETCH_URL, tableState);
}

export async function fetch_Log(id: number, ): Promise<Response> {
  return await apiFetch(`${ LOG_FETCH_URL }/${ id }`);
}