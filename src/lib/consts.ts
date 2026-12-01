export const DEFAULT_PAGE_SIZE = 10
export const ALTERT_TIME = 6000 // ms
export const ADMIN_ROLE = 'ADMIN'
export const ROLES_CACHE_KEY = "AUTH_USER_CACHE";
export const MAX_ALL_DATA_SIZE = 1000000;
// Browser settings from .env (NEXT_PUBLIC_: written into the browser code at build time).
// Number(undefined) is NaN, which ?? doesn't catch: use the default unless the value is a
// positive number. A NaN delay made setInterval run every few ms.
const fromEnv = (raw: string | undefined, defaultValue: number): number => {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : defaultValue;
};
export const FILTER_DEBOUCE_TIME = fromEnv(process.env.NEXT_PUBLIC_FILTER_DEBOUNCE_MS, 500); // ms
export const SESSION_CHECK_INTERVAL = fromEnv(process.env.NEXT_PUBLIC_SESSION_CHECK_INTERVAL_SECONDS, 60) * 1000; // seconds -> ms
