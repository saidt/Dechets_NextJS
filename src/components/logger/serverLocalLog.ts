import { logLevel } from "@/lib/serverFileLog";
import { LogLevel } from "@/types/log";

/**
 * Log line written by the server itself (API routes, server code): the same line as
 * /api/protected/log writes for the browser (clientLocalLog).
 * Never call /api/protected/log from the server: the request would come from the server's
 * IP and user agent, and the session check (bound to the browser and IP) would revoke the
 * user's session.
 */
export function serverLocalLog(level: LogLevel, message: string, context?: Record<string, unknown>) {
  logLevel(level, context ? `${message} | context=${JSON.stringify(context)}` : message, '');
}
