import { AuthOptions } from 'next-auth';
import { v4 as uuid } from "uuid"
import CredentialsProvider  from 'next-auth/providers/credentials';
import { credentials_Schema } from '@/types/credentials';
import { prisma } from './prisma';
import { Log_Type } from '@/types/log-db';
import { create_Log } from '@/app/db-data/log';
import { dbLogin, INVALID_CREDENTIALS, LoginRejectedError, loginLockedUntil, LOGIN_BLOCKED_MESSAGE, LOGIN_FAILED_MESSAGE, LOGIN_SUCCESS_MESSAGE } from '@/app/db-data/auth';
import { ZodError } from 'zod';
import { logError, logWarn } from './serverFileLog';
import { LOGIN_MAX_FAILURES, SESSION_MAX_AGE_HOURS } from './authSettings';
import { getClientInfo } from './client-info';
import { hashSessionToken } from './crypt';
import { consoleDebug, consoleError, consoleWarn } from './consoleLog';

export const authOptions: AuthOptions = {
  // No adapter: with Credentials + JWT strategy NextAuth never uses one; the Session
  // rows are created, checked and deleted by this app (jwt callback, auth-lib).
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_HOURS * 60 * 60, // seconds
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        userId: { label: "User Id" },
        password: { label: "Password", type: "password" },
      },
      // Checks the password directly (no HTTP call to a public login route)
      async authorize(credentials) {
        // User id as stored in LOG (USER_ID is 20 characters)
        const userId = typeof credentials?.userId === 'string' ? credentials.userId.trim().slice(0, 20) : '';

        // Lockout after LOGIN_MAX_FAILURES failed logins: refuse without checking the password
        let lockedUntil: Date | null = null;
        try {
          lockedUntil = userId ? await loginLockedUntil(userId) : null;
        }
        catch (err) {
          logError('authorize lockout check', err);
          throw new Error("Login unavailable, please try again later !");
        }
        if (lockedUntil) {
          await create_Log({
            id: 0,
            date_oper: new Date(),
            user_id: userId,
            severite: 'warn',
            message: LOGIN_BLOCKED_MESSAGE,
            contexte: JSON.stringify({ lockedUntil }),
          }).catch(() => undefined);
          const minutes = Math.max(1, Math.ceil((lockedUntil.getTime() - Date.now()) / 60000));
          logWarn(`Login refused for user "${userId}"`, `user id locked for ${minutes} more minute(s) after ${LOGIN_MAX_FAILURES} failed logins`);
          throw new Error(`Too many failed logins (${LOGIN_MAX_FAILURES}): try again in ${minutes} minute(s) !`);
        }

        try {
          const parsedCredentials = credentials_Schema.parse(credentials);
          return await dbLogin(parsedCredentials);
        }
        catch (err) {
          const rejected = err instanceof ZodError || (err instanceof Error && err.message === INVALID_CREDENTIALS);
          if (!rejected) {
            // Database or other technical error: not a failed login
            logError('authorize', err);
            throw new Error("Login unavailable, please try again later !");
          }
          // Why it was refused: server log only (the user always gets INVALID_CREDENTIALS)
          const reason = err instanceof ZodError
            ? `invalid input (${err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')})`
            : err instanceof LoginRejectedError ? err.reason : 'invalid credentials';
          logWarn(`Login failed for user "${userId}"`, reason);
          // Failed attempts are logged (user id only, never the password), to spot password guessing
          await create_Log({
            id: 0,
            date_oper: new Date(),
            user_id: userId || null,
            severite: 'warn',
            message: LOGIN_FAILED_MESSAGE,
            contexte: '',
          }).catch(() => undefined);
          // Same message whatever the reason (unknown user, wrong password, invalid input)
          throw new Error(INVALID_CREDENTIALS);
        }
      }
    }),
  ],
  pages: {
    signIn: "/auth/login",
    signOut: "/auth/logout",
    error: "/error",
  },
  callbacks: {
    async redirect({ url, baseUrl }) {
      //consoleInfo('callbacks url : ', url);
      //consoleInfo('callbacks baseUrl : ', baseUrl);
      // Allow relative URLs
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      //if (url.startsWith("/")) return url;

      // Respect same-origin absolute URLs
      try {
        const u = new URL(url);
        if (u.origin === baseUrl) return url;

        // If a callbackUrl param exists within an absolute signin URL
        const cb = u.searchParams.get("callbackUrl");
        //consoleInfo('callbacks callbackUrl : ', cb);
        if (cb) {
          const cbUrl = new URL(cb, baseUrl);
          if (cbUrl.origin === baseUrl) return cbUrl.toString();
        }
      } 
      catch {
        // If url is not a valid absolute URL, ignore and fall back
      }
      
      // DEFAULT: when no callbackUrl or it's external → send to "/"
      return baseUrl;
    },

    async session({ session, token }) {
      try {
        if (token.sub) {
          session.user.id = token.sub;
          session.sessionUuid = token.sessionUuid as string;
          // Show the expiry from the Session row; fall back to the login-time value
          const dbSession = token.sessionUuid
            ? await prisma.session.findUnique({ where: { sessionToken: hashSessionToken(token.sessionUuid as string) } })
            : null;
          session.expiresAt = dbSession?.expires ?? token.expiresAt
          // This session's login and the one before (from LOG, read once at login)
          session.user.loginAt = token.loginAt
          session.user.previousLoginAt = token.previousLoginAt
        }
        return session;
      }
      catch (err) {
        throw err;
      }
    },

    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.credentials = true

        // Housekeeping: drop expired sessions (logins are rare, so this is cheap)
        await prisma.session.deleteMany({
          where: { expires: { lt: new Date() } },
        });

        const sessionUuid = uuid()
        const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_HOURS * 60 * 60 * 1000) // SESSION_MAX_AGE_HOURS after login

        // Bind the session to the browser and IP address it is created from
        const { userAgent, ip } = await getClientInfo()

        const createdSession = await prisma.session.create({
          data: { 
            // Only the hash is stored; the clear id goes into the encrypted cookie (token.sessionUuid)
            sessionToken : hashSessionToken(sessionUuid),
            userId: user.id,
            expires: expiresAt,
            userAgent,
            ipAddress: ip,
          }
        })

        // This login, and the previous one from LOG. The jwt callback runs before the
        // signIn event, so this login's "User logged in" row isn't written yet.
        const loginAt = new Date()
        const previousLogin = await prisma.log.findFirst({
          where: { user_id: user.id, message: LOGIN_SUCCESS_MESSAGE, date_oper: { lt: loginAt } },
          orderBy: { date_oper: 'desc' },
          select: { date_oper: true },
        })
        token.loginAt = loginAt
        token.previousLoginAt = previousLogin?.date_oper

        if (!createdSession) {
          throw new Error("Failed to create session")
        }

        token.sessionUuid = sessionUuid;
        token.userId = user.id;
        token.expiresAt = expiresAt;

        //consoleInfo('jwt token: ', token)
      }

      return token
    },
  },  
  events: {
    async signIn({ user }) {
      //consoleInfo("User signed in:", user.id);
      const log : Log_Type = {
        id: 0,
        date_oper: new Date(),
        user_id: user.id,
        severite: 'info',
        message: LOGIN_SUCCESS_MESSAGE,
        contexte: ''
      }
      await create_Log(log)
    },
    async signOut({ token }) {
      //consoleInfo("User signed out:", token.userId);
      await prisma.session.deleteMany({
        where: { sessionToken: hashSessionToken(token.sessionUuid) },
      });
    },
  },
  logger: {
    error(code, metadata) {
      consoleError(code, metadata)
    },
    warn(code) {
      consoleWarn(code)
    },
    debug(code, metadata) {
      consoleDebug(code, metadata)
    }
  },
  secret: process.env.NEXTAUTH_SECRET,
};