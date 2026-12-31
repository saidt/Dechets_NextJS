import NextAuth, { CredentialsSignin, type NextAuthConfig } from 'next-auth';
import { v4 as uuid } from "uuid"
import Credentials from 'next-auth/providers/credentials';
import MicrosoftEntraID from 'next-auth/providers/microsoft-entra-id';
import { credentials_Schema } from '@/types/credentials';
import { prisma } from './prisma';
import { Log_Type } from '@/types/log-db';
import { create_Log } from '@/app/db-data/log';
import { dbEntraLogin, dbLogin, INVALID_CREDENTIALS, LoginRejectedError, loginLockedUntil, LOGIN_BLOCKED_MESSAGE, LOGIN_FAILED_MESSAGE, LOGIN_SUCCESS_MESSAGE } from '@/app/db-data/auth';
import { ZodError } from 'zod';
import { logError, logWarn } from './serverFileLog';
import { LOGIN_MAX_FAILURES, LOGIN_PASSWORD_ENABLED, SESSION_MAX_AGE_HOURS } from './authSettings';
import { getClientInfo } from './client-info';
import { hashSessionToken } from './crypt';
import { consoleError, consoleWarn } from './consoleLog';

/**
 * Refused login. Auth.js v5 sends only `code` to the browser (signIn() result `code`,
 * error "CredentialsSignin"); any other error thrown in authorize() reaches the browser
 * as "Configuration" without its message. The codes are read by LoginForm.
 */
class LoginRefused extends CredentialsSignin {
  constructor(code: string) {
    super();
    this.code = code;
  }
}

/** Codes sent to the login page (LoginForm turns them into messages). */
export const LOGIN_CODE_INVALID = 'invalid';            // wrong user id or password
export const LOGIN_CODE_UNAVAILABLE = 'unavailable';    // database or other technical error
export const LOGIN_CODE_LOCKED = 'locked';              // followed by ":<minutes>"

/**
 * Microsoft Entra ID login, offered only when its 3 settings are present:
 *   AUTH_MICROSOFT_ENTRA_ID_ID      application (client) id
 *   AUTH_MICROSOFT_ENTRA_ID_SECRET  client secret
 *   AUTH_MICROSOFT_ENTRA_ID_ISSUER  https://login.microsoftonline.com/<tenant id>/v2.0
 * Redirect URI of the app registration: <site>/api/auth/callback/microsoft-entra-id
 */
const entraIssuer = process.env.AUTH_MICROSOFT_ENTRA_ID_ISSUER ?? '';
const entraConfigured = !!(process.env.AUTH_MICROSOFT_ENTRA_ID_ID && process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET && entraIssuer);
if (!entraConfigured && !LOGIN_PASSWORD_ENABLED && process.env.NEXT_PHASE !== 'phase-production-build') {
  // Nobody can log in: say so in the server log at startup (not during the image build,
  // which has no secrets)
  logError('auth', new Error('No login method: set the 3 AUTH_MICROSOFT_ENTRA_ID_* settings, or LOGIN_PASSWORD_ENABLED=true'));
}
// Tenant id from the issuer: only accounts of this tenant may log in
const entraTenantId = entraIssuer.match(/microsoftonline\.com\/([^/]+)\/v2\.0/)?.[1] ?? '';
export const ENTRA_PROVIDER_ID = 'microsoft-entra-id';

/** The claims of the Microsoft id token used here */
type EntraProfile = { oid?: string; tid?: string; name?: string; email?: string; preferred_username?: string };

/** Microsoft sign-in name (UPN, prenom.nom@company), matched against USER_.EMAIL */
function entraEmail(profile: EntraProfile | undefined): string {
  return (profile?.preferred_username ?? profile?.email ?? '').trim();
}

export const authConfig: NextAuthConfig = {
  // Behind the ingress the host comes from the proxy headers; without this Auth.js v5
  // refuses requests in production ("UntrustedHost") unless AUTH_URL is set.
  trustHost: true,
  // No adapter: with Credentials + JWT strategy NextAuth never uses one; the Session
  // rows are created, checked and deleted by this app (jwt callback, auth-lib).
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_HOURS * 60 * 60, // seconds
  },
  providers: [
    // User id / password: only when LOGIN_PASSWORD_ENABLED=true (see authSettings.ts)
    ...(LOGIN_PASSWORD_ENABLED ? [
      Credentials({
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
            throw new LoginRefused(LOGIN_CODE_UNAVAILABLE);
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
            throw new LoginRefused(`${LOGIN_CODE_LOCKED}:${minutes}`);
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
              throw new LoginRefused(LOGIN_CODE_UNAVAILABLE);
            }
            // Why it was refused: server log only (the browser always gets LOGIN_CODE_INVALID)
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
            throw new LoginRefused(LOGIN_CODE_INVALID);
          }
        }
      }),
    ] : []),
    ...(entraConfigured ? [
      MicrosoftEntraID({
        clientId: process.env.AUTH_MICROSOFT_ENTRA_ID_ID,
        clientSecret: process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET,
        issuer: entraIssuer,
        // No User.Read: the Microsoft Graph photo is not needed
        authorization: { params: { scope: 'openid profile email' } },
        // Replaces the default profile, which calls Graph for the photo and puts it
        // (base64) in the session cookie. id: the Entra object id, replaced by USER_.ID
        // in the signIn callback.
        profile: (profile) => ({
          id: (profile as EntraProfile).oid,
          name: profile.name,
          email: entraEmail(profile as EntraProfile),
        }),
      }),
    ] : []),
  ],
  pages: {
    signIn: "/auth/login",
    signOut: "/auth/logout",
    error: "/error",
  },
  callbacks: {
    /**
     * Microsoft login: allowed only if a USER_ row has the account's UPN as EMAIL, so access and roles
     * stay managed in the database. Credentials logins were already checked in authorize().
     * Returning a path refuses the login and sends the browser to that page.
     */
    async signIn({ user, account, profile }) {
      if (account?.provider !== ENTRA_PROVIDER_ID) return true;

      const entra = profile as EntraProfile | undefined;
      const email = entraEmail(entra);
      try {
        if (!entra?.oid) {
          throw new LoginRejectedError('no object id (oid) in the Microsoft token');
        }
        if (entraTenantId && entra.tid !== entraTenantId) {
          throw new LoginRejectedError(`account of another tenant (${entra.tid})`);
        }
        const local = await dbEntraLogin(email);
        if (!local) {
          throw new LoginRejectedError('no USER_ row with this EMAIL');
        }

        // From here on user.id is USER_.ID: Auth.js passes this same object to the jwt
        // callback and the signIn event (no adapter), so the Session row, LOG and roles
        // work as for a password login.
        user.id = local.id;
        user.name = local.name;
        user.email = local.email;
        return true;
      }
      catch (err) {
        if (!(err instanceof LoginRejectedError)) {
          logError('signIn microsoft-entra-id', err);
          return '/auth/login?error=EntraUnavailable';
        }
        logWarn(`Microsoft login refused for "${email}"`, err.reason);
        await create_Log({
          id: 0,
          date_oper: new Date(),
          user_id: null,
          severite: 'warn',
          message: LOGIN_FAILED_MESSAGE,
          contexte: JSON.stringify({ provider: ENTRA_PROVIDER_ID, email }),
        }).catch(() => undefined);
        return '/auth/login?error=EntraNotAllowed';
      }
    },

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
          session.provider = token.provider;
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

    async jwt({ token, user, account }) {
      if (user?.id) {
        token.sub = user.id;
        token.provider = account?.provider ?? 'credentials';   // 'credentials' or 'microsoft-entra-id'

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
      if (!user.id) return;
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
    async signOut(message) {
      // JWT sessions: the message holds the token (no adapter, so never { session })
      const sessionUuid = 'token' in message ? message.token?.sessionUuid : undefined;
      //consoleInfo("User signed out:", message.token?.userId);
      if (!sessionUuid) return;
      await prisma.session.deleteMany({
        where: { sessionToken: hashSessionToken(sessionUuid) },
      });
    },
  },
  logger: {
    error(error) {
      // A refused login is expected (already in the server log and LOG): not an error
      if (error instanceof CredentialsSignin) return;
      consoleError(error.name, error)
    },
    warn(code) {
      consoleWarn(code)
    },
    // No debug logger: Auth.js calls a custom one even without `debug: true`, and its
    // debug details include the login request body (user id and password in clear).
  },
  // Same variable as before: the password hashes depend on it (see crypt.ts)
  secret: process.env.NEXTAUTH_SECRET,
};

/**
 * handlers: the /api/auth/* route; auth(): the current session on the server
 * (replaces getServerSession(authOptions)); signIn / signOut: server-side versions.
 */
export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);