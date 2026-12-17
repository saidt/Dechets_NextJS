export const LOG_ADMIN_ROLE : string = "dbo.LOG.ADMIN"
export const ADMIN_LOGS_URL : string = "/protected/admin/logs"
export const ADMIN_LOGS_FETCH_URL : string = "/api/protected/log-file"

/** One day of the winston log files (GET <ADMIN_LOGS_FETCH_URL>/<date>). */
export type Admin_Log_Day_Type = {
  date: string;
  text: string;
  truncated: boolean;   // only the end of the day was sent (LOG_MAX_BYTES)
};
