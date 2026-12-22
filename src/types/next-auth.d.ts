// The import makes this file a module, so the declarations below augment next-auth
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    sessionUuid: string;
    expiresAt: Date;
    user: {
      id: string;
      name: string;
      email: string;
      loginAt?: Date;          // this session's login
      previousLoginAt?: Date;  // the login before it (LOG)
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    sessionUuid: string;
    userId: string;
    expiresAt: Date;
    loginAt?: Date;
    previousLoginAt?: Date;
  }
}