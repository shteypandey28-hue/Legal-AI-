"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FolderOpen,
  FilePenLine,
  CheckCircle2,
  Layers,
  ArrowRight,
  Scale,
  BookOpen,
  FilePlus2,
  MessagesSquare,
  ChevronRight,
} from "lucide-react";
import { casesApi } from "@/lib/api";
import type { CaseStats, Case } from "@/types";
import { useAuthStore } from "@/lib/auth-store";
import { buttonVariants, Button } from "@/components/ui/button";
import { CaseList } from "@/components/case-list";
export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [data, setData] = useState<{ stats: CaseStats; cases: Case[] }>();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const [today] = useState(() => new Date());
  useEffect(() => {
    let active = true;
    Promise.all([casesApi.getStats(), casesApi.list({ page: 1, page_size: 5 })])
      .then(([stats, { cases }]) => {
        if (active) setData({ stats, cases });
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const stats = data?.stats;
  const hour = today.getHours();
  return (
    <div className="page">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-1">
        <div>
          <p className="eyebrow mb-2 text-brand">
            {today.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <h1 className="font-legal text-[clamp(2rem,3vw,2.65rem)] leading-tight break-words">
            Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"},{" "}
            {user?.full_name.split(" ")[0]}.
          </h1>
        </div>
        <Link href="/dashboard/cases/new" className={buttonVariants()}>
          <FilePlus2 />
          Create case
        </Link>
      </div>
      {failed ? (
        <div role="alert" className="panel flex items-center justify-between p-5 text-sm">
          Case summary unavailable.
          <Button
            onClick={() => {
              setFailed(false);
              retry((n) => n + 1);
            }}
          >
            Retry
          </Button>
        </div>
      ) : (
        <section
          aria-label="Case overview"
          className="panel grid grid-cols-2 overflow-hidden md:grid-cols-4"
        >
          {(
            [
              ["Total cases", stats?.total_cases, FolderOpen, "text-info bg-info/10"],
              ["Active cases", stats?.active_cases, Layers, "text-success bg-success/10"],
              ["Drafting", stats?.drafting, FilePenLine, "text-brand bg-brand/10"],
              ["Filed", stats?.filed, CheckCircle2, "text-primary bg-accent"],
            ] as const
          ).map(([label, value, Icon, color]) => (
            <div
              key={label}
              className="p-4 even:border-l max-md:nth-[n+3]:border-t md:not-first:border-l xl:p-6"
            >
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className={"grid size-8 place-items-center rounded-lg " + color}>
                  <Icon size={17} />
                </span>
                {label}
              </div>
              <p className="mt-3 text-3xl font-medium tabular-nums">{value ?? "—"}</p>
            </div>
          ))}
        </section>
      )}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">
        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b p-5">
            <h2 className="text-lg font-semibold">Recent cases</h2>
            <Link
              className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              href="/dashboard/cases"
            >
              View all <ArrowRight size={15} />
            </Link>
          </div>
          {failed ? (
            <p className="p-5 text-muted-foreground">Could not load cases.</p>
          ) : (
            <CaseList cases={data?.cases ?? []} loading={!data} />
          )}
        </section>
        <section className="panel p-2">
          <h2 className="px-3 py-3 text-lg font-semibold">Quick actions</h2>
          {(
            [
              [
                "Draft a document",
                "Start with an existing case",
                FilePenLine,
                "/dashboard/cases?tool=generate",
              ],
              [
                "Review an objection",
                "Check a draft against objections",
                Scale,
                "/dashboard/cases?tool=objection",
              ],
              [
                "Research a case",
                "Ask about case documents",
                MessagesSquare,
                "/dashboard/cases?tool=chat",
              ],
              ["Legal Library", "Browse legal sources and notes", BookOpen, "/dashboard/library"],
            ] as const
          ).map(([label, caption, Icon, href]) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-lg p-3 hover:bg-muted"
            >
              <Icon size={19} className="shrink-0 text-primary" />
              <div className="flex-1">
                <p className="text-sm font-medium">{label}</p>
                <p className="mt-1 text-xs text-muted-foreground">{caption}</p>
              </div>
              <ChevronRight size={15} className="text-muted-foreground" />
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
