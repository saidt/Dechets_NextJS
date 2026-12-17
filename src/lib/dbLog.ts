import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import { create_Log } from '@/app/db-data/log';
import { logError } from './serverFileLog';
import { LogLevel } from '@/types/log-level';

/**
 * Audit entry in the LOG table, written directly by server code (API routes).
 * The user id comes from the session, never from the caller. Never throws: a
 * logging failure is written to the server log and must not break the request.
 */
export async function dbLog(level: LogLevel, message: string, context?: Record<string, unknown>): Promise<void> {
  try {
    const session = await getServerSession(authOptions);
    await create_Log({
      id: 0,
      date_oper: new Date(),
      user_id: session?.user?.id ?? null,
      severite: level,
      message,
      contexte: JSON.stringify(context ?? {}),
    });
  }
  catch (err) {
    logError(`dbLog: ${message}`, err);
  }
}
