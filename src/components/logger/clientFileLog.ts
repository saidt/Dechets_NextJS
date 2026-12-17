import { consoleError } from "@/lib/consoleLog";
import { LogLevel } from "@/types/log-level";

export async function clientFileLog(
  level: LogLevel,
  message: string,
  cookieHeader: string,
  context?: Record<string, unknown>
) {

  try {
    await fetch('/api/protected/log-file', {
      method: "POST",
      headers: {
        cookie: cookieHeader,
      },
      credentials: 'include',
      body: JSON.stringify({ level, message, context }),
    });
  }
  catch {
    // never throw from logging
    consoleError('clientFileLog fetch api error !')
  }
}