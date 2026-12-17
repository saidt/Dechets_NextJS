"use client"

import { createContext, useEffect, ReactNode, useState } from "react";
import { useSession } from "next-auth/react";
import { User_Type } from "@/types/user";
import { clientLocalLog } from "@/components/logger/clientLocalLog";
import { getUser, getUserRoles } from "@/lib/user";
//import { consoleInfo } from "@/lib/clientFileLog";
import { getAllCookies } from "@/lib/html";
import { clientError } from "@/lib/error";
import { usePathname, useRouter } from "next/navigation";
import { ROLES_CACHE_KEY } from "@/lib/consts";

export type AuthContextType = {
  user: User_Type | null;
  authLoading: boolean;
  userError: Error | null;
  hasRole: (role: string) => boolean;
  hasAnyRole: (requiredRoles: string[]) => boolean;
  refreshAuth: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {

  const cacheUser = (user: User_Type) => {
    sessionStorage.setItem(ROLES_CACHE_KEY, JSON.stringify(user));
  };

  const getCachedUser = (): User_Type | null => {
    try {
      const cached = sessionStorage.getItem(ROLES_CACHE_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  };

  // The first render must be the same on the server (no sessionStorage there) and in the
  // browser, otherwise React reports a hydration mismatch: start with no user and
  // authLoading = true (pages wait instead of deciding "no role"), then read the cached
  // user after mount.
  const [user, setUser] = useState<User_Type | null>(null);
  const [userError, setUserError] = useState<Error | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  // Declared before the fetch effect below: if that one starts a refresh, its
  // setAuthLoading(true) comes after this setAuthLoading(false) and wins.
  useEffect(() => {
    setUser(getCachedUser());
    setAuthLoading(false);
  }, []);

  const { data: session, status } = useSession();
  const userId = session?.user.id;
  const router = useRouter()
  const pathName = usePathname()

  //consoleInfo("AuthProvider session: ", session);
  //consoleInfo("AuthProvider userId: ", userId);

  const refreshAuth = async() => {
    if (!userId) {
      return
    }
    
    try {
      setAuthLoading(true)
      setUserError(null)
      //await new Promise((resolve) => setTimeout(resolve, 100));

      const [fetchedUser, roles] = await Promise.all([
        getUser(userId),
        getUserRoles(userId),
      ]);
      fetchedUser.roles = roles
      setUser(fetchedUser)
      cacheUser(fetchedUser);
      //consoleInfo("AuthProvider fetchedUser: ", fetchedUser);
    }
    catch (err: unknown) {
      const allCookies = getAllCookies()
      const errStr = `refreshAuth: ${String(err)}`
      clientLocalLog("error", errStr, allCookies, {});
      setUserError(new Error(errStr));
      clientError('refreshAuth', err, pathName, router)
    }
    finally {
      setAuthLoading(false)
    }
  }

  // A super user passes every role check (the API routes check it again on the server)
  const isSuperUser = (): boolean => user?.super_user?.trim().toUpperCase() === 'O'

  const hasRole = (role: string) : boolean => {
    if (! user) { 
      return false;
    }
    return isSuperUser() || user.roles.includes(role.trim().toUpperCase())
  }

  function hasAnyRole(requiredRoles: string[]): boolean {
    if (! user) { 
      return false;
    }
    return isSuperUser() || requiredRoles.some(role =>
      user.roles.includes(role.trim().toUpperCase())
    );
  }

  //if (status === "loading" || authLoading) return <LoadingCircle />

  useEffect(() => {
    async function fetch_Auth() {
      // Not on /auth pages (login): a session that ended still reads as "authenticated" there
      if (status === "authenticated" && userId && !pathName?.startsWith("/auth")) {
        //consoleInfo("AuthProvider fetch_User");
        const allCookies = getAllCookies();
        try {
          setUserError(null)
          await refreshAuth()       
        } 
        catch (err: unknown) {
          const errStr = `Fetch User: ${String(err)}`
          clientLocalLog("error", errStr, allCookies, {});
          setUserError(new Error(errStr));
          clientError('refreshAuth', err, pathName, router)
        }
      }
    }
    fetch_Auth();
  }, [session, session?.user, session?.user.id]);

  return (
    <AuthContext.Provider
      value={{
        user,
        userError,
        authLoading,
        hasRole,
        hasAnyRole,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;