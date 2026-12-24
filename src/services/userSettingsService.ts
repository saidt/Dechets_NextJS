"use client";

import { clientFileLog } from "@/components/logger/clientFileLog";
import { apiFetch } from "@/lib/apiFetch";
import { getAllCookies, getResponseData } from "@/lib/html";
import { removeEmptyValues } from "@/lib/lib";
import { TableState } from "@/lib/types";
import { USER_FETCH_URL } from "@/types/user";

const USER_SETTINGS_KEY = process.env.NEXT_PUBLIC_CONTEXT_SETTINGS_KEY || 'userSettings'

// ---- Saved context and last viewed record (database, USER_TABLE_PARAM) ----
// One row per user and table: "Enregistrer / Charger / Supprimer contexte" and
// "Last accessed". Kept on the server, so the user finds them on any computer.

const paramUrl = (userId: string, tableName: string) =>
  `${USER_FETCH_URL}/${encodeURIComponent(userId)}/table-param/${encodeURIComponent(tableName)}`;

type TableParam<T extends Record<string, any>> = {
  state: TableState<T> | null;
  lastAccessedId: string | null;
};

const readTableParam = async <T extends Record<string, any>>(userId: string, tableName: string)
  : Promise<TableParam<T>> => {
  try {
    const response = await apiFetch(paramUrl(userId, tableName));
    return await getResponseData<TableParam<T>>(response, 'table-param GET api error');
  }
  catch {
    clientFileLog("error", "Read user table param", getAllCookies(), { tableName });
    return { state: null, lastAccessedId: null };
  }
};

/** Saves the list's context. Throws on error, so the caller can say so. */
export const saveTableState = async <T extends Record<string, any>>(
  userId: string,
  tableName: string,
  state: TableState<T>
): Promise<void> => {
  // Only the filled filters; the screen's fixed filter is never saved
  const { permanentFilter: _fixed, ...context } = { ...state, filter: removeEmptyValues(state.filter) };
  const response = await apiFetch(paramUrl(userId, tableName), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ state: context }),
  });
  await getResponseData(response, 'table-param PUT api error');
};

export const loadTableState = async <T extends Record<string, any>>(
  userId: string,
  tableName: string
): Promise<TableState<T> | null> => (await readTableParam<T>(userId, tableName)).state;

/** Deletes the saved context; false if there was none. Throws on error. */
export const deleteTableState = async (userId: string, tableName: string): Promise<boolean> => {
  const response = await apiFetch(paramUrl(userId, tableName), { method: 'DELETE' });
  const { deleted } = await getResponseData<{ deleted: boolean }>(response, 'table-param DELETE api error');
  return deleted;
};

/** Remembers the last record viewed. Doesn't wait and never fails the page. */
export const saveLastAccessedId = (userId: string, tableName: string, id: string | number): void => {
  apiFetch(paramUrl(userId, tableName), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lastAccessedId: String(id) }),
  }).catch(() => {
    clientFileLog("error", "Save last viewed id", getAllCookies(), { tableName });
  });
};

export const loadLastAccessedId = async (userId: string, tableName: string): Promise<string | null> =>
  (await readTableParam(userId, tableName)).lastAccessedId;

// ---- List state for the browser tab (sessionStorage) ----
// Saved after every change of a list's state (page, size, sort, filters, quick
// search) and read first when the list is displayed again; the saved context
// (localStorage, "Save / Read context") is only the fallback. Keyed by user,
// table and page path, so a child list keeps one state per parent record.

const sessionTableKey = (userId: string, tableName: string, path: string) =>
  `${userId}-${tableName}-${path}-${USER_SETTINGS_KEY}`;

export const saveSessionTableState = <T extends Record<string, any>>(
  userId: string,
  tableName: string,
  path: string,
  state: TableState<T>
): void => {
  if (typeof window === 'undefined') return; // server render: no sessionStorage
  try {
    const cleanState = { ...state, filter: removeEmptyValues(state.filter) };
    sessionStorage.setItem(sessionTableKey(userId, tableName, path), JSON.stringify(cleanState));
  }
  catch {
    // storage full or blocked: the list still works, it just won't be restored
  }
};

export const loadSessionTableState = <T extends Record<string, any>>(
  userId: string,
  tableName: string,
  path: string
): TableState<T> | null => {
  if (typeof window === 'undefined') return null;
  try {
    const saved = sessionStorage.getItem(sessionTableKey(userId, tableName, path));
    return saved ? JSON.parse(saved) : null;
  }
  catch {
    return null;
  }
};

/** Removes one list's state kept for this browser tab (sessionStorage). */
export const deleteSessionTableState = (userId: string, tableName: string, path: string): void => {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(sessionTableKey(userId, tableName, path));
  }
  catch {
    // storage blocked: nothing to delete
  }
};

