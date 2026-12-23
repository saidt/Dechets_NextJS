"use client";

import { createContext, useContext, useEffect, useRef } from "react";

/**
 * Keyboard shortcuts of a page (lists and record pages).
 *
 * Keys are written "ctrl+r", "ctrl+left", "ctrl+delete", "left", "right", "enter", "escape";
 * "ctrl" also stands for Cmd on a Mac. A key with no handler (undefined) keeps the browser's
 * own behaviour; a handled one cancels it (Ctrl+R no longer reloads, Ctrl+P no longer opens
 * the browser's print...).
 *
 * Ignored:
 * - while a dialog, menu or drop-down is open (they have their own keys: Escape closes them);
 * - with Alt or Shift held, and for a key held down (auto-repeat);
 * - in a field: Left / Right (they move the cursor); Enter in a multi-line field, a drop-down
 *   or on a button (it opens or clicks them);
 * - inside a ShortcutsScope disabled: the lists shown in a record page's tabs, so the keys go
 *   to the record page only.
 */
export type ShortcutMap = Partial<Record<string, () => void | Promise<void>>>;

const ShortcutsDisabledContext = createContext(false);

/** Turns the shortcuts off for the lists inside (a record page's tabs). */
export const ShortcutsScope = ({ disabled, children }: { disabled: boolean; children: React.ReactNode }) => (
  <ShortcutsDisabledContext.Provider value={disabled}>{children}</ShortcutsDisabledContext.Provider>
);

const KEY_NAMES: Record<string, string> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  Enter: "enter",
  Escape: "escape",
  Delete: "delete",
};

function keyName(e: KeyboardEvent): string | null {
  const key = KEY_NAMES[e.key] ?? (e.key.length === 1 ? e.key.toLowerCase() : null);
  if (!key) return null;
  return (e.ctrlKey || e.metaKey ? "ctrl+" : "") + key;
}

function isTextField(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (el as HTMLElement).isContentEditable;
}

function ignoredInContext(name: string, target: Element | null): boolean {
  if (name === "left" || name === "right") return isTextField(target);
  if (name === "enter") {
    if (!target) return false;
    return target.tagName === "TEXTAREA"
      || target.tagName === "BUTTON"
      || target.tagName === "A"
      || target.getAttribute("role") === "combobox"
      || target.hasAttribute("aria-haspopup");
  }
  return false;
}

// An open dialog, menu, drop-down or temporary drawer (MUI Modal; kept-mounted closed ones are hidden)
const modalOpen = () => !!document.querySelector(".MuiModal-root:not(.MuiModal-hidden)");

export function useShortcuts(shortcuts: ShortcutMap, enabled = true) {
  const disabledByScope = useContext(ShortcutsDisabledContext);
  const active = enabled && !disabledByScope;

  // The latest handlers, without re-attaching the listener on every render
  const shortcutsRef = useRef(shortcuts);
  useEffect(() => {
    shortcutsRef.current = shortcuts;
  });

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.altKey || e.shiftKey) return;
      const name = keyName(e);
      if (!name) return;
      const handler = shortcutsRef.current[name];
      if (!handler) return;
      if (modalOpen()) return;
      if (ignoredInContext(name, e.target as Element | null)) return;
      e.preventDefault();
      void handler();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);
}
