"use client";
import { useSyncExternalStore } from "react";
import { useAuthStore } from "@/lib/auth-store";
function listen(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("lexdraft-reading", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("lexdraft-reading", callback);
  };
}
export function useReadingSize() {
  const id = useAuthStore((s) => s.user?.id);
  const key = "lexdraft-reading-" + id;
  const size = useSyncExternalStore(
    listen,
    () => Number(localStorage.getItem(key)) || 18,
    () => 18,
  );
  function setSize(value: number) {
    localStorage.setItem(key, String(value));
    window.dispatchEvent(new Event("lexdraft-reading"));
  }
  return { size, setSize };
}

export function usePreference<T extends string>(name: string, options: readonly T[]) {
  const id = useAuthStore((s) => s.user?.id);
  const key = "lexdraft-" + name + "-" + id;
  const value = useSyncExternalStore(
    listen,
    () => options.find((o) => o === localStorage.getItem(key)) ?? options[0],
    () => options[0],
  );
  function save(next: T) {
    localStorage.setItem(key, next);
    window.dispatchEvent(new Event("lexdraft-reading"));
  }
  return [value, save] as const;
}
export const sidebarModes = ["Automatic", "Expanded", "Compact"] as const;
export const libraryModes = ["Text", "Notes", "Research"] as const;
