"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export const UNSAVED_CHANGES_MESSAGE = "Des modifications ne sont pas enregistrées. Les abandonner ?";

/** Marker of the extra history entry pushed while a form has unsaved changes. */
const GUARD_KEY = "__unsavedGuard";
const onGuardEntry = () => !!(window.history.state as Record<string, unknown> | null)?.[GUARD_KEY];

/**
 * Asks before leaving a page whose form has unsaved changes:
 * - closing or reloading the tab: the browser's own question (beforeunload);
 * - the app's links (menu, breadcrumb, page search...): caught on click;
 * - the browser's Back button: while dirty, the page adds a history entry with the same
 *   address. Back only removes that entry (the page stays), and the question is asked:
 *   "Annuler" puts the entry back, "OK" goes back for real.
 *
 * Before the page itself navigates (router.replace / router.back) once its changes are
 * saved or dropped, await `leaveGuard()`: it removes the extra entry first, so the
 * navigation doesn't land on it.
 */
export function useUnsavedChangesGuard(isDirty: boolean) {
  const router = useRouter();
  const dirtyRef = useRef(isDirty);
  /** The extra entry exists and is the current one */
  const guardActive = useRef(false);
  /** Resolves the history.back() made by leaveGuard, whose popstate is ours */
  const pendingLeave = useRef<{ promise: Promise<void>; resolve: () => void } | null>(null);
  /** A link to another site was confirmed: no second question from beforeunload */
  const leavingSite = useRef(false);

  const leaveGuard = useCallback((): Promise<void> => {
    if (pendingLeave.current) return pendingLeave.current.promise;
    if (!guardActive.current || !onGuardEntry()) {
      guardActive.current = false;
      return Promise.resolve();
    }
    guardActive.current = false;
    let resolve!: () => void;
    const promise = new Promise<void>((r) => { resolve = r; });
    pendingLeave.current = { promise, resolve };
    window.history.back();
    return promise;
  }, []);

  const pushGuard = () => {
    // Next.js's patched pushState keeps its own state (__NA, tree) in the new entry;
    // no address: the URL doesn't change and the router isn't asked to navigate
    window.history.pushState({ [GUARD_KEY]: true }, "");
    guardActive.current = true;
  };

  // Back button
  useEffect(() => {
    const onPopState = () => {
      if (pendingLeave.current) {           // our own leaveGuard()
        const { resolve } = pendingLeave.current;
        pendingLeave.current = null;
        resolve();
        return;
      }
      if (!guardActive.current) return;
      if (onGuardEntry()) return;           // Forward onto the entry: nothing to do
      // Back from the extra entry: same address, the page and its form are still there
      guardActive.current = false;
      if (dirtyRef.current && !window.confirm(UNSAVED_CHANGES_MESSAGE)) {
        pushGuard();
        return;
      }
      window.history.back();                // leave for real (Next.js handles that one)
    };
    window.addEventListener("popstate", onPopState);
    // Opened on an extra entry left behind (page reloaded while dirty): drop it, so the
    // next Back leaves the page at once
    if (onGuardEntry()) {
      guardActive.current = true;
      void leaveGuard();
    }
    return () => window.removeEventListener("popstate", onPopState);
  }, [leaveGuard]);

  // Add the entry when the form becomes dirty, remove it when it is clean again
  useEffect(() => {
    dirtyRef.current = isDirty;
    if (isDirty && !guardActive.current && !pendingLeave.current) pushGuard();
    else if (!isDirty && guardActive.current) void leaveGuard();
  }, [isDirty, leaveGuard]);

  // Tab close / reload, and the app's links
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (leavingSite.current) return;
      e.preventDefault();
      e.returnValue = "";   // older browsers need it set to show their question
    };
    // Capture phase on document: runs before the link's own (Next.js) click handler
    const onLinkClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.getAttribute("target") === "_blank") return;
      const href = link.getAttribute("href") ?? "";
      if (href === "" || href.startsWith("#")) return;
      e.preventDefault();
      e.stopPropagation();
      if (!window.confirm(UNSAVED_CHANGES_MESSAGE)) return;
      // Remove the extra entry first, so Back from the next page doesn't land on it
      const url = new URL(link.href, window.location.href);
      const sameSite = url.origin === window.location.origin;
      void leaveGuard().then(() => {
        if (sameSite) router.push(url.pathname + url.search + url.hash);
        else { leavingSite.current = true; window.location.assign(url.href); }
      });
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onLinkClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onLinkClick, true);
    };
  }, [isDirty, leaveGuard, router]);

  return { leaveGuard };
}
