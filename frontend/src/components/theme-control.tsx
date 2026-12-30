"use client";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
const subscribe = () => () => {};
export function ThemeControl({
  publicOnly = false,
  expanded = false,
}: {
  publicOnly?: boolean;
  expanded?: boolean;
}) {
  const { theme, setTheme } = useTheme();
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const path = usePathname();
  if (publicOnly && (path.startsWith("/dashboard") || path === "/")) return null;
  const choices = [
    ["system", Monitor],
    ["light", Sun],
    ["dark", Moon],
  ] as const;
  const value = ready ? theme : "system";
  return (
    <div
      role="group"
      aria-label="Appearance"
      className={
        expanded
          ? "grid grid-cols-3 gap-2"
          : "inline-flex items-center rounded-lg border bg-card p-0.5 " +
            (publicOnly ? "fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 shadow-sm" : "")
      }
    >
      {choices.map(([id, Icon]) => (
        <button
          type="button"
          key={id}
          title={id + " theme"}
          aria-label={"Use " + id + " theme"}
          aria-pressed={value === id}
          onClick={() => setTheme(id)}
          className={
            "flex items-center justify-center rounded-md capitalize text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground " +
            (expanded ? "gap-2 border py-4 text-sm max-sm:flex-col aria-pressed:border-ring" : "size-8")
          }
        >
          <Icon size={16} />
          {expanded && id}
        </button>
      ))}
    </div>
  );
}
