export const DEFAULT_PAGE_SIZE = 10
export const ALTERT_TIME = 6000 // ms
export const ADMIN_ROLE = 'ADMIN'
export const ROLES_CACHE_KEY = "AUTH_USER_CACHE";
export const MAX_ALL_DATA_SIZE = 1000000;
export const FILTER_DEBOUCE_TIME = Number(process.env.NEXT_PUBLIC_FILTER_DEBOUNCE_MS) ?? 500;
export const SESSION_CHECK_INTERVAL = Number(process.env.NEXT_PUBLIC_SESSION_CHECK_INTERVAL_SECONDS) ?? 60 * 1000;