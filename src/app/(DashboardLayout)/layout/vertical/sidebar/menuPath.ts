import { useSyncExternalStore } from "react";

/**
 * The menu level shown in the sidebar: the titles of the sub-menus opened from level 1
 * ([] = level 1). Kept in sessionStorage, so the panel reopens (and the page reloads) on the
 * same level, per browser tab. Titles, not ids: MenuItems ids change on every load.
 */
const KEY = "sidebar-menu-path";
const listeners = new Set<() => void>();
let current: string | null = null; // JSON of the path, read from sessionStorage once

function read(): string {
  if (current === null) {
    try {
      current = sessionStorage.getItem(KEY) ?? "[]";
    } catch {
      current = "[]"; // storage blocked: the level is kept for this page only
    }
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function setMenuPath(path: string[]) {
  current = JSON.stringify(path);
  try {
    sessionStorage.setItem(KEY, current);
  } catch {
    // storage blocked: keep it in memory only
  }
  listeners.forEach((l) => l());
}

/** The saved path; [] on the server, so the first render matches the server's. */
export function useMenuPath(): string[] {
  const json = useSyncExternalStore(subscribe, read, () => "[]");
  try {
    const path = JSON.parse(json);
    return Array.isArray(path) ? path.filter((t): t is string => typeof t === "string") : [];
  } catch {
    return [];
  }
}
