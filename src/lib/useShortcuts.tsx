"use client";

import { createContext, useContext, useEffect, useMemo, useRef } from "react";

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
 * - inside a ShortcutsScope disabled: the lists shown in a record page's tabs and the dialogs,
 *   so the keys go to the record page only.
 *
 * Returns the active keys: give them to ShortcutsProvider around the page, so its buttons show
 * their key in the tooltip (useShortcutHint).
 */
export type ShortcutMap = Partial<Record<string, () => void | Promise<void>>>;

type ShortcutsContextValue = { disabled: boolean; keys: ReadonlySet<string> };
const NO_KEYS: ReadonlySet<string> = new Set();
const ShortcutsContext = createContext<ShortcutsContextValue>({ disabled: false, keys: NO_KEYS });
const DISABLED: ShortcutsContextValue = { disabled: true, keys: NO_KEYS };

/** Turns the shortcuts (and their tooltips) off inside: a record page's tabs, dialogs. */
export const ShortcutsScope = ({ disabled, children }: { disabled: boolean; children: React.ReactNode }) => {
  const parent = useContext(ShortcutsContext);
  return (
    <ShortcutsContext.Provider value={disabled ? DISABLED : parent}>{children}</ShortcutsContext.Provider>
  );
};

/** The page's active keys (useShortcuts' result), for its buttons' tooltips. */
export const ShortcutsProvider = ({ keys, children }: { keys: ReadonlySet<string>; children: React.ReactNode }) => {
  const parent = useContext(ShortcutsContext);
  const value = useMemo(() => (parent.disabled ? DISABLED : { disabled: false, keys }), [parent.disabled, keys]);
  return <ShortcutsContext.Provider value={value}>{children}</ShortcutsContext.Provider>;
};

// How a key is written in a tooltip
const KEY_LABELS: Record<string, string> = {
  left: "←", right: "→", enter: "Entrée", escape: "Échap", delete: "Suppr",
};
function keyLabel(name: string): string {
  return name.split("+").map((part) => part === "ctrl" ? "Ctrl" : KEY_LABELS[part] ?? part.toUpperCase()).join("+");
}

/** "Rafraîchir" -> "Rafraîchir (Ctrl+R)" when the page's shortcut for that button is active. */
export function useShortcutHint(tip: string, key: string): string {
  const { keys } = useContext(ShortcutsContext);
  return keys.has(key) ? `${tip} (${keyLabel(key)})` : tip;
}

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

export function useShortcuts(shortcuts: ShortcutMap, enabled = true): ReadonlySet<string> {
  const { disabled: disabledByScope } = useContext(ShortcutsContext);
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

  // The active keys, for the tooltips (a stable Set while they don't change)
  const activeKeys = active
    ? Object.keys(shortcuts).filter((k) => shortcuts[k]).sort().join(" ")
    : "";
  return useMemo(() => new Set(activeKeys ? activeKeys.split(" ") : []), [activeKeys]);
}
