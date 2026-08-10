"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/lib/auth-store";
import { Button } from "@/components/ui/button";
import ChatbotWidget from "@/components/ChatbotWidget";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Scale,
  LayoutDashboard,
  FolderOpen,
  Plus,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Loader2,
  PlusCircle,
  FileText,
  User,
  Library,
  BookOpen
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/cases", label: "Cases", icon: FolderOpen },
  { href: "/dashboard/cases/new", label: "New Case", icon: PlusCircle },
  { href: "/dashboard/library", label: "Legal Library", icon: BookOpen },
  { href: "/dashboard/settings/templates", label: "Templates", icon: FileText },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, isOnboarded, loadUser, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // Authentication & Onboarding Protection
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push("/login");
      } else if (!isOnboarded) {
        router.push("/onboarding");
      }
    }
  }, [isAuthenticated, isLoading, isOnboarded, router]);

  if (isLoading || !isAuthenticated || (!isOnboarded && isAuthenticated)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* ── Sidebar ────────────────────────────────────────── */}
      <aside
        className={`fixed left-0 top-0 h-full z-40 border-r border-border/50 bg-card/50 backdrop-blur-xl flex flex-col transition-all duration-300 ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border/50">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shrink-0">
                <Scale className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight">
                Lex<span className="text-amber-500">Draft</span>
              </span>
            </div>
          )}
          {collapsed && (
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mx-auto">
              <Scale className="h-4 w-4 text-white" />
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <ChevronRight className="h-3 w-3" />
            ) : (
              <ChevronLeft className="h-3 w-3" />
            )}
          </Button>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-1 px-2">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-amber-500/10 text-amber-500"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                </Link>
              );
            })}
          </nav>
        </ScrollArea>

        {/* User */}
        <div className="p-4 border-t border-border/50 bg-[#0f0f11]/50 backdrop-blur-md">
          {!collapsed ? (
            <div className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-white/5 transition-colors group">
              <div className="relative shrink-0">
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-500 to-orange-600 rounded-full blur-[2px] opacity-70 group-hover:opacity-100 transition-opacity" />
                <Avatar className="h-10 w-10 relative border-2 border-[#121214]">
                  <AvatarFallback className="bg-[#1a1a1f] text-amber-500 text-sm font-bold">
                    {user?.full_name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate text-white/90 group-hover:text-white transition-colors">{user?.full_name}</p>
                <p className="text-[11px] font-medium text-amber-500/80 truncate capitalize">
                  {user?.role?.replace("_", " ") || "Lawyer"}
                </p>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 shrink-0 text-white/50 hover:text-red-400 hover:bg-red-400/10 transition-colors" 
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-full h-12 rounded-xl text-white/50 hover:text-red-400 hover:bg-red-400/10 transition-colors" 
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5" />
            </Button>
          )}
        </div>
      </aside>

      {/* ── Main Content ───────────────────────────────────── */}
      <main
        className={`flex-1 h-screen overflow-y-auto transition-all duration-300 ${
          collapsed ? "ml-16" : "ml-64"
        }`}
      >
        <div className="min-h-full">
          {children}
        </div>
      </main>

      {/* Floating Onboarding & Navigation Assistant */}
      <ChatbotWidget />
    </div>
  );
}
