import { getServerSession, Session } from 'next-auth';
import { authOptions } from './auth';
import { prisma } from './prisma';
import { has_User_Role } from '@/app/db-data/user-role';
import { hashSessionToken } from './crypt';
import { setUserId } from './telemetry/user';

/** Why a session was rejected; also used as the ?error= code of the login page. */
export type SessionError = 'SessionNotFound' | 'SessionUiidNotFound' | 'DbSessionNotFound' | 'SessionExpired';

export type SessionCheck =
  | { session: Session; error: null }
  | { session: null; error: SessionError };

/**
 * Checks the NextAuth session (JWT cookie) and its row in the Session table:
 * the row must exist, belong to the same user and not be expired. Deleting a
 * Session row therefore logs that user out on their next request.
 *
 * Fixed expiry: the row expires SESSION_MAX_AGE_HOURS after login, whatever the
 * activity, so a stolen session cookie stops working at that time at the latest.
 *
 * The browser and IP address stored at login are for display only (Sessions
 * lists): they are not checked, so a phone moving from Wi-Fi to 4G or a browser
 * update keeps its session.
 * Used by proxy.ts and by API routes (so they don't rely on proxy.ts having run).
 */
export async function checkSession(): Promise<SessionCheck> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!session || !userId) {
    return { session: null, error: 'SessionNotFound' };
  }

  const sessionUuid = session.sessionUuid;
  if (!sessionUuid) {
    return { session: null, error: 'SessionUiidNotFound' };
  }

  // Session.sessionToken holds the SHA-256 of the session id, not the id itself
  const sessionToken = hashSessionToken(sessionUuid);
  const dbSession = await prisma.session.findUnique({
    where: { sessionToken },
  });
  if (!dbSession || dbSession.userId.trim() !== userId.trim()) {
    return { session: null, error: 'DbSessionNotFound' };
  }
  if (new Date(dbSession.expires).getTime() < Date.now()) {
    return { session: null, error: 'SessionExpired' };
  }

  setUserId(userId);
  return { session, error: null };
}

/** The current session if it is valid in the database, otherwise null. */
export async function getValidSession(): Promise<Session | null> {
  return (await checkSession()).session;
}

export async function checkLoggedIn(): Promise<boolean> {
  return (await getValidSession()) !== null;
}

export async function checkRole(roleId: string): Promise<boolean> {
  const session = await getValidSession();
  const userId = session?.user?.id;
  const role = roleId.trim().toUpperCase();

  if (userId && (await has_User_Role(userId, role))) {
    return true;
  }

  return false;
}

/** True if two user ids are the same user (USER_.ID is compared trimmed, case-insensitive). */
export function isSameUser(a: string | null | undefined, b: string | null | undefined): boolean {
  return !!a && !!b && a.trim().toUpperCase() === b.trim().toUpperCase();
}
