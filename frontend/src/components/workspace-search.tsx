"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, BookOpen, Folder, History } from "lucide-react";
import {
  Command,
  CommandList,
  CommandItem,
  CommandInput,
  CommandGroup,
  CommandEmpty,
} from "./ui/command";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { libraryApi, type LibraryItem } from "@/lib/api";
import { navigation, loadCases, matchesCase } from "@/lib/workspace";
import type { Case } from "@/types";
export function WorkspaceSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [sources, setSources] = useState<{ cases: Case[]; library: LibraryItem[]; error: boolean }>();
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!open) return;
    const ac = new AbortController();
    Promise.allSettled([loadCases(ac.signal), libraryApi.list()]).then(([c, l]) => {
      if (!ac.signal.aborted)
        setSources({
          cases: c.status === "fulfilled" ? c.value : [],
          library: l.status === "fulfilled" ? l.value : [],
          error: c.status === "rejected" || l.status === "rejected",
        });
    });
    return () => ac.abort();
  }, [open]);
  const q = query.trim().toLowerCase();
  function close() {
    setOpen(false);
    setQuery("");
    setSources(undefined);
  }
  function go(href: string) {
    if (q) setRecent((old) => [query, ...old.filter((v) => v !== query)].slice(0, 4));
    close();
    router.push(href);
  }
  return (
    <>
      <button
        aria-label="Search workspace"
        title="Search workspace (⌘ or Ctrl + K)"
        onClick={() => setOpen(true)}
        className="flex h-9 items-center gap-2 rounded-lg border bg-background px-2.5 text-sm text-muted-foreground hover:border-ring sm:w-56 lg:w-72"
      >
        <Search size={16} />
        <span className="hidden sm:block">Search workspace</span>
        <kbd className="ml-auto hidden rounded border bg-card px-1.5 text-xs sm:block">⌘ K</kbd>
      </button>
      <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : close())}>
        <DialogContent className="sm:max-w-xl p-1 gap-0" showCloseButton={false}>
          <DialogTitle className="sr-only">Search workspace</DialogTitle>
          <Command shouldFilter={false} className="h-auto">
            <CommandInput
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Search cases, clients, library and pages…"
            />
            <CommandList className="max-h-[55dvh]">
              {!sources && (
                <p role="status" className="p-3 text-sm text-muted-foreground">
                  Loading workspace…
                </p>
              )}
              {sources?.error && (
                <p role="alert" className="p-3 text-sm text-warning">
                  Some results could not be loaded. Reopen search to retry.
                </p>
              )}
              {sources && <CommandEmpty>No matching cases, resources or pages.</CommandEmpty>}
              {!q && recent.length > 0 && (
                <CommandGroup heading="Recent searches in this session">
                  {recent.map((r) => (
                    <CommandItem key={r} value={"recent" + r} onSelect={() => setQuery(r)}>
                      <History />
                      {r}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              <CommandGroup heading="Go to">
                {navigation
                  .filter((n) => n.label.toLowerCase().includes(q))
                  .map((n) => (
                    <CommandItem key={n.href} value={n.href} onSelect={() => go(n.href)}>
                      <n.icon />
                      {n.label}
                    </CommandItem>
                  ))}
              </CommandGroup>
              <CommandGroup heading={q ? "Cases" : "Recently updated"}>
                {sources?.cases
                  .filter((c) => matchesCase(c, q))
                  .slice(0, q ? 12 : 3)
                  .map((c) => (
                    <CommandItem
                      key={c.id}
                      value={"case" + c.id}
                      onSelect={() => go("/dashboard/cases/" + c.id)}
                    >
                      <Folder />
                      <span className="truncate">{c.case_title}</span>
                    </CommandItem>
                  ))}
              </CommandGroup>
              {q && (
                <CommandGroup heading="Library titles">
                  {sources?.library
                    .filter((i) => i.title.toLowerCase().includes(q))
                    .slice(0, 10)
                    .map((i) => (
                      <CommandItem
                        key={i.id}
                        value={"lib" + i.id}
                        onSelect={() => go("/dashboard/library?item=" + i.id)}
                      >
                        <BookOpen />
                        {i.title}
                      </CommandItem>
                    ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
