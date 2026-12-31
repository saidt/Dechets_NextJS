import { prisma } from "@/lib/prisma";
import { SESSION_MAX_AGE_HOURS } from "@/lib/authSettings";
import { hashSessionToken } from "@/lib/crypt";
import { User_Session_Type } from "@/types/user-session";
import { Admin_Session_Type } from "@/types/admin-session";

/** Active (not expired) sessions of a user, newest first. Never returns the session token. */
export async function list_User_Sessions(userId: string, currentSessionId: string): Promise<User_Session_Type[]> {
  const currentSessionToken = currentSessionId ? hashSessionToken(currentSessionId) : '';
  const rows = await prisma.session.findMany({
    where: { userId, expires: { gt: new Date() } },
    orderBy: { expires: "desc" },
    select: { id: true, sessionToken: true, expires: true, userAgent: true, ipAddress: true },
  });

  return rows.map((row) => ({
    id: row.id,
    // Sessions have a fixed lifetime, so the login time is expires - SESSION_MAX_AGE_HOURS
    started: new Date(row.expires.getTime() - SESSION_MAX_AGE_HOURS * 60 * 60 * 1000).toISOString(),
    expires: row.expires.toISOString(),
    userAgent: row.userAgent,
    ipAddress: row.ipAddress,
    current: row.sessionToken === currentSessionToken,
  }));
}

/** Deletes one session of a user. Returns false if the user has no such session. */
export async function delete_User_Session(userId: string, sessionId: string): Promise<boolean> {
  const result = await prisma.session.deleteMany({
    where: { id: sessionId, userId },
  });
  return result.count > 0;
}

/** Active (not expired) sessions of all users, newest first (admin). Never returns the session token. */
export async function list_All_Sessions(currentSessionId: string): Promise<Admin_Session_Type[]> {
  const currentSessionToken = currentSessionId ? hashSessionToken(currentSessionId) : '';
  const rows = await prisma.session.findMany({
    where: { expires: { gt: new Date() } },
    orderBy: { expires: "desc" },
    select: {
      id: true, sessionToken: true, userId: true, expires: true, userAgent: true, ipAddress: true,
      user: { select: { name: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    userId: row.userId.trim(),
    userName: row.user?.name?.trim() ?? null,
    started: new Date(row.expires.getTime() - SESSION_MAX_AGE_HOURS * 60 * 60 * 1000).toISOString(),
    expires: row.expires.toISOString(),
    userAgent: row.userAgent,
    ipAddress: row.ipAddress,
    current: row.sessionToken === currentSessionToken,
  }));
}

/** Deletes any session (admin). Returns the deleted session's user id, or null if not found. */
export async function delete_Session(sessionId: string): Promise<string | null> {
  const row = await prisma.session.findUnique({ where: { id: sessionId }, select: { userId: true } });
  if (!row) {
    return null;
  }
  await prisma.session.deleteMany({ where: { id: sessionId } });
  return row.userId.trim();
}

/** Deletes all sessions of a user except the given one ("log out everywhere else"). Returns how many. */
export async function delete_Other_User_Sessions(userId: string, currentSessionId: string): Promise<number> {
  const others = { userId, NOT: { sessionToken: hashSessionToken(currentSessionId) } };
  // Count only the sessions that were still active (the profile lists those); expired
  // rows, kept until the next login's clean-up, are deleted too but not counted
  const active = await prisma.session.count({ where: { ...others, expires: { gt: new Date() } } });
  await prisma.session.deleteMany({ where: others });
  return active;
}

/** Deletes all sessions of a user, the current one included (password change). Returns how many. */
export async function delete_All_User_Sessions(userId: string): Promise<number> {
  const result = await prisma.session.deleteMany({ where: { userId } });
  return result.count;
}
