"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FolderOpen,
  FileText,
  Clock,
  CheckCircle,
  Plus,
  ArrowRight,
  Scale,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { casesApi } from "@/lib/api";
import { STAGE_COLORS } from "@/lib/constants";
import type { CaseStats, Case } from "@/types";
import { useAuthStore } from "@/lib/auth-store";

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState<CaseStats | null>(null);
  const [recentCases, setRecentCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsData, casesData] = await Promise.all([
          casesApi.getStats(),
          casesApi.list({ page: 1, page_size: 5 }),
        ]);
        setStats(statsData);
        setRecentCases(casesData.cases);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const statCards = [
    {
      label: "Total Cases",
      value: stats?.total_cases ?? 0,
      icon: FolderOpen,
      color: "from-blue-500 to-cyan-500",
    },
    {
      label: "Active Cases",
      value: stats?.active_cases ?? 0,
      icon: TrendingUp,
      color: "from-green-500 to-emerald-500",
    },
    {
      label: "Drafting",
      value: stats?.drafting ?? 0,
      icon: FileText,
      color: "from-purple-500 to-pink-500",
    },
    {
      label: "Filed",
      value: stats?.filed ?? 0,
      icon: CheckCircle,
      color: "from-amber-500 to-orange-500",
    },
  ];

  const [greeting, setGreeting] = useState("Good morning");
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 12 && hour < 17) setGreeting("Good afternoon");
    else if (hour >= 17) setGreeting("Good evening");
  }, []);

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* ── Welcome Header ─────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 bg-[#121214] border border-white/5 p-8 rounded-2xl">
        <div className="space-y-4 flex-1">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              {greeting}, {user?.full_name?.split(" ")[0]}.
            </h1>
            <p className="text-white/50 text-sm mt-1">
              How can I help you?
            </p>
          </div>
        </div>

        <Link href="/dashboard/cases/new" className="shrink-0">
          <Button className="h-12 px-6 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-bold border-0 rounded-xl shadow-[0_0_20px_rgba(217,160,91,0.2)]">
            <Plus className="mr-2 h-4 w-4" />
            New Case
          </Button>
        </Link>
      </div>

      {/* ── Stats Grid ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="border-border/50 bg-card/50">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`h-9 w-9 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}
                >
                  <stat.icon className="h-4 w-4 text-white" />
                </div>
              </div>
              <p className="text-3xl font-bold">{loading ? "—" : stat.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Quick Actions ──────────────────────────────────── */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          {
            icon: Plus,
            title: "Create New Case",
            description: "Start a new service matter case",
            href: "/dashboard/cases/new",
            color: "from-amber-500 to-orange-500",
          },
          {
            icon: Sparkles,
            title: "Generate Draft",
            description: "AI-powered Writ Petition drafting",
            href: "/dashboard/cases",
            color: "from-purple-500 to-pink-500",
          },
          {
            icon: Scale,
            title: "Court Objection AI",
            description: "Handle objections with targeted revisions",
            href: "/dashboard/cases",
            color: "from-blue-500 to-cyan-500",
          },
        ].map((action, i) => (
          <Link key={i} href={action.href}>
            <Card className="group border-border/50 bg-card/50 hover:bg-card/80 cursor-pointer transition-all duration-300 h-full">
              <CardContent className="p-5">
                <div
                  className={`h-10 w-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-semibold mb-1">{action.title}</h3>
                <p className="text-sm text-muted-foreground">{action.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* ── Recent Cases ───────────────────────────────────── */}
      <Card className="border-border/50 bg-card/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Cases</CardTitle>
          <Link href="/dashboard/cases">
            <Button variant="ghost" size="sm" className="text-amber-500">
              View All
              <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading cases...
            </div>
          ) : recentCases.length === 0 ? (
            <div className="text-center py-12">
              <FolderOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No cases yet</p>
              <Link href="/dashboard/cases/new">
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0"
                >
                  <Plus className="mr-2 h-3 w-3" />
                  Create First Case
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentCases.map((c) => (
                <Link key={c.id} href={`/dashboard/cases/${c.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                        <FileText className="h-4 w-4 text-amber-500" />
                      </div>
                      <div>
                        <p className="font-medium group-hover:text-amber-500 transition-colors">
                          {c.case_title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {c.client_name} • {c.matter_type.replace("_", " ")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        variant="secondary"
                        className={STAGE_COLORS[c.current_stage] || ""}
                      >
                        {c.current_stage.replace("_", " ")}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(c.updated_at).toLocaleDateString("en-IN")}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
