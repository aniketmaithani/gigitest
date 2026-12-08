"use client";

import { useSyncExternalStore } from "react";

/** Subscribe to a CSS media query. `serverValue` is used for SSR and hydration. */
export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue
  );
}

const noop = () => () => {};
/** Data Saver preference (static for the page's lifetime). */
export function useSaveData() {
  return useSyncExternalStore(
    noop,
    () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
    () => false
  );
}
