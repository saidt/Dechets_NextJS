// The imports make this file a module, so the declarations below augment next-auth.
// next-auth/jwt must be imported too: without it the JWT augmentation is not applied.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import NextAuth, { type DefaultSession } from "next-auth";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    sessionUuid: string;
    expiresAt: Date;
    provider?: string;         // how the user logged in: 'credentials' or 'microsoft-entra-id'
    user: {
      id: string;
      name: string;
      email: string;
      loginAt?: Date;          // this session's login
      previousLoginAt?: Date;  // the login before it (LOG)
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    sessionUuid: string;
    userId: string;
    expiresAt: Date;
    provider?: string;
    loginAt?: Date;
    previousLoginAt?: Date;
  }
}
