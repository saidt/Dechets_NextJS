import { consoleError } from "@/lib/clientFileLog";
import { LogLevel } from "@/types/log";

export async function clientLocalLog(
  level: LogLevel,
  message: string,
  cookieHeader: string,
  context?: Record<string, unknown>
) {

  try {
    await fetch('/api/protected/log', {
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
    consoleError('clientLocalLog fetch api error !')
  }
}