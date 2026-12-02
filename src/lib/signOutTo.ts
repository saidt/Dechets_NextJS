import { signOut } from "next-auth/react";

/**
 * Signs out, then goes to a page of THIS site (relative address).
 *
 * signOut({ callbackUrl, redirect: true }) lets NextAuth build the address from
 * NEXTAUTH_URL; when it is not set (as behind the production ingress), NextAuth
 * falls back to http://localhost:3000 and the browser lands on localhost.
 * Here the session is ended without a redirect and the browser goes to the page
 * itself, so it stays on the site it is on, whatever the configuration.
 */
export async function signOutTo(path: string = "/auth/login"): Promise<void> {
  try {
    await signOut({ redirect: false });
  }
  finally {
    // Even if the sign-out call failed: the login page signs out a dead cookie itself
    window.location.assign(path);
  }
}
