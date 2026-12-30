"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Scale, Loader2, LogOut, PanelLeft, Plus, ChevronRight, Menu } from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";
import { navigation } from "@/lib/workspace";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ThemeControl } from "@/components/theme-control";
import { WorkspaceSearch } from "@/components/workspace-search";
import ChatbotWidget from "@/components/ChatbotWidget";
import { usePreference, sidebarModes } from "@/components/reading-preference";
import { cn } from "@/lib/utils";
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter(),
    path = usePathname();
  const { user, isLoading, isAuthenticated, isOnboarded, loadUser, logout } = useAuthStore();
  const [compact, setCompact] = useState<boolean>();
  useEffect(() => {
    const reset = () => setCompact(undefined);
    window.addEventListener("lexdraft-reading", reset);
    return () => window.removeEventListener("lexdraft-reading", reset);
  }, []);
  const [drawer, setDrawer] = useState(false);
  const inCase = /^\/dashboard\/cases\/\d+/.test(path);
  const [sidebarMode] = usePreference("sidebar", sidebarModes);
  const collapsed = compact ?? (sidebarMode === "Automatic" ? inCase : sidebarMode === "Compact");
  useEffect(() => {
    loadUser();
  }, [loadUser]);
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) router.replace("/login");
      else if (!isOnboarded) router.replace("/onboarding");
    }
  }, [isLoading, isAuthenticated, isOnboarded, router]);
  if (isLoading || !isAuthenticated || !isOnboarded || !user)
    return (
      <div role="status" className="grid min-h-dvh place-items-center">
        <Loader2 className="animate-spin text-primary" />
        <span className="sr-only">Opening your workspace</span>
      </div>
    );
  const title =
    navigation.find((n) => path === n.href)?.label ??
    (inCase ? "Case workspace" : path.startsWith("/dashboard/library/") ? "Reference books" : "Plans");
  function sidebar(small: boolean) {
    const link = (n: (typeof navigation)[number]) => {
      const active =
        path === n.href ||
        (path.startsWith(n.href + "/") && n === navigation[2]) ||
        (inCase && n === navigation[1]);
      return (
        <Link
          key={n.href}
          title={n.label}
          aria-label={n.label}
          aria-current={active ? "page" : undefined}
          onClick={() => setDrawer(false)}
          href={n.href}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 h-10 text-sm font-medium",
            small && "justify-center",
            active
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <n.icon size={18} />
          {!small && n.label}
        </Link>
      );
    };
    return (
      <>
        <Link
          href="/dashboard"
          onClick={() => setDrawer(false)}
          aria-label="LexDraft dashboard"
          className={cn(
            "flex h-16 shrink-0 items-center gap-2.5 px-2 text-xl font-semibold tracking-tight",
            small && "justify-center",
          )}
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-primary text-primary-foreground">
            <Scale size={21} />
          </span>
          {!small && (
            <span>
              Lex<span className="text-brand">Draft</span>{" "}
              <span className="text-sm font-medium text-muted-foreground">AI</span>
            </span>
          )}
        </Link>
        <Link
          href="/dashboard/cases/new"
          onClick={() => setDrawer(false)}
          title="New case"
          aria-label="New case"
          className={cn(buttonVariants(), "my-4", small && "px-0")}
        >
          <Plus />
          {!small && "New case"}
        </Link>
        <nav className="min-h-36 flex-1 space-y-1 overflow-y-auto" aria-label="Workspace">
          {!small && <p className="eyebrow px-3 pb-2 pt-4">Workspace</p>}
          {navigation.slice(0, 2).map(link)}
          {!small ? <p className="eyebrow px-3 pb-2 pt-7">Legal tools</p> : <hr className="my-3" />}
          {navigation.slice(2, 4).map(link)}
        </nav>
        <div className="pb-3">{link(navigation[4])}</div>
        <div className="flex shrink-0 items-center justify-center gap-1 border-t py-4">
          {!small && (
            <Link
              href="/dashboard/settings"
              onClick={() => setDrawer(false)}
              className="flex min-w-0 flex-1 items-center gap-2 rounded-lg p-1 hover:bg-muted"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                {user?.full_name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{user?.full_name}</p>
                <p className="truncate text-xs capitalize text-muted-foreground">
                  {user?.role.replaceAll("_", " ")}
                </p>
              </div>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            title="Sign out"
            aria-label="Sign out"
            onClick={() => {
              logout();
              router.replace("/login");
            }}
          >
            <LogOut />
          </Button>
        </div>
      </>
    );
  }
  return (
    <div className="flex min-h-dvh">
      <a
        href="#workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-card focus:p-3"
      >
        Skip to content
      </a>
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-sidebar px-3 transition-[width] xl:flex",
          collapsed ? "w-[68px]" : "w-60",
        )}
      >
        {sidebar(collapsed)}
      </aside>
      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent side="left" className="w-72 gap-0 overflow-y-auto bg-sidebar px-3">
          <SheetTitle className="sr-only">Main navigation</SheetTitle>
          {sidebar(false)}
          <div className="flex shrink-0 items-center justify-between border-t py-3 text-sm sm:hidden">
            Appearance <ThemeControl />
          </div>
        </SheetContent>
      </Sheet>
      <div className="min-w-0 flex-1">
        <header className="workspace-header sticky top-0 z-30 flex items-center gap-2 border-b bg-card px-3 sm:px-5">
          <Button
            aria-label="Open navigation"
            className="xl:hidden"
            size="icon"
            variant="ghost"
            onClick={() => setDrawer(true)}
          >
            <Menu />
          </Button>
          <Button
            aria-label="Toggle sidebar"
            aria-expanded={!collapsed}
            title="Toggle sidebar"
            className="hidden xl:flex"
            size="icon"
            variant="ghost"
            onClick={() => setCompact(!collapsed)}
          >
            <PanelLeft />
          </Button>
          <div className="mr-auto flex min-w-0 items-center gap-2 text-sm font-medium">
            <span className="hidden items-center gap-2 text-muted-foreground xl:flex">
              {inCase ? <Link href="/dashboard/cases">My cases</Link> : "Workspace"}{" "}
              <ChevronRight size={14} />
            </span>
            <span className="truncate">{title}</span>
          </div>
          <WorkspaceSearch />
          <div className="hidden sm:block">
            <ThemeControl />
          </div>
          <ChatbotWidget />
        </header>
        <main id="workspace" className="min-w-0" key={path}>
          {children}
        </main>
      </div>
    </div>
  );
}
