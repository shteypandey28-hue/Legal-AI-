"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Plus, Search } from "lucide-react";
import { MATTER_TYPES, CASE_STAGES } from "@/lib/constants";
import { loadCases, matchesCase } from "@/lib/workspace";
import { CaseList } from "@/components/case-list";
import type { Case } from "@/types";
function Filter({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: readonly { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v || "all")}>
      <SelectTrigger aria-label={label}>
        <SelectValue>{items.find((i) => i.value === value)?.label ?? label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{label}</SelectItem>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
function Directory() {
  const [cases, setCases] = useState<Case[]>();
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);
  const [search, setSearch] = useState(""),
    [matter, setMatter] = useState("all"),
    [stage, setStage] = useState("all"),
    [page, setPage] = useState(0);
  const tool = useSearchParams().get("tool") ?? "";
  const intent: Record<string, string> = {
    generate: "draft a document",
    objection: "review an objection",
    chat: "start case research",
  };
  useEffect(() => {
    const ac = new AbortController();
    loadCases(ac.signal)
      .then((data) => {
        if (!ac.signal.aborted) setCases(data);
      })
      .catch(() => {
        if (!ac.signal.aborted) setError(true);
      });
    return () => ac.abort();
  }, [attempt]);
  const rows = (cases ?? []).filter(
    (c) =>
      (matter === "all" || matter === c.matter_type) &&
      (stage === "all" || stage === c.current_stage) &&
      matchesCase(c, search),
  );
  const filtered = !!search || matter !== "all" || stage !== "all";
  return (
    <div className="page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">
          My cases {cases && <span className="text-lg text-muted-foreground">{rows.length}</span>}
        </h1>
        <Link className={buttonVariants()} href="/dashboard/cases/new">
          <Plus />
          New case
        </Link>
      </div>
      {Object.hasOwn(intent, tool) && (
        <div className="rounded-lg bg-accent p-4 text-sm text-accent-foreground">
          Select a case to {intent[tool]}.{" "}
          <Link href="/dashboard/cases" className="underline">
            Cancel
          </Link>
        </div>
      )}
      <section className="panel overflow-hidden">
        <div className="grid gap-3 border-b p-4 sm:grid-cols-2 md:grid-cols-[1fr_190px_180px_auto]">
          <div className="relative sm:max-md:col-span-2">
            <Search className="absolute top-3 left-3 text-muted-foreground" size={16} />
            <Input
              aria-label="Search cases"
              className="pl-9"
              placeholder="Title, client or case number"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
          </div>
          <Filter
            label="All matter types"
            items={MATTER_TYPES}
            value={matter}
            onChange={(v) => {
              setMatter(v);
              setPage(0);
            }}
          />
          <Filter
            label="All stages"
            items={CASE_STAGES}
            value={stage}
            onChange={(v) => {
              setStage(v);
              setPage(0);
            }}
          />
          {filtered && (
            <Button
              variant="ghost"
              onClick={() => {
                setSearch("");
                setStage("all");
                setMatter("all");
                setPage(0);
              }}
            >
              Reset
            </Button>
          )}
        </div>
        {error ? (
          <div role="alert" className="p-5">
            Cases unavailable.{" "}
            <Button
              onClick={() => {
                setError(false);
                retry((n) => n + 1);
              }}
            >
              Retry
            </Button>
          </div>
        ) : (
          <CaseList
            cases={rows.slice(page * 15, (page + 1) * 15)}
            loading={!cases}
            filtered={filtered}
            tab={Object.hasOwn(intent, tool) ? tool : ""}
          />
        )}
        {rows.length > 15 && (
          <div className="flex items-center justify-between border-t p-3 text-sm">
            <Button variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            {page + 1} of {Math.ceil(rows.length / 15)}
            <Button
              variant="outline"
              disabled={(page + 1) * 15 >= rows.length}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
export default function CasesListPage() {
  return (
    <Suspense>
      <Directory />
    </Suspense>
  );
}
