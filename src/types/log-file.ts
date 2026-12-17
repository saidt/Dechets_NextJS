export const LOG_FILE_ROLE : string = "dbo.LOG-FILE"
export const LOG_FILE_URL : string = "/protected/log-file"
export const LOG_FILE_FETCH_URL : string = "/api/protected/log-file"

/** One day of the winston log files (GET <LOG_FILE_FETCH_URL>/<date>). */
export type Log_File_Type = {
  date: string;
  text: string;
  truncated: boolean;   // only the end of the day was sent (LOG_MAX_BYTES)
};