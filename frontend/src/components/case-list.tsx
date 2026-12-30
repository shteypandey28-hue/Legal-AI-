import Link from "next/link";
import { ArrowUpRight, Folder, FolderOpen } from "lucide-react";
import { buttonVariants } from "./ui/button";
import { Badge } from "./ui/badge";
import { STAGE_COLORS } from "@/lib/constants";
import type { Case } from "@/types";
export function CaseList({
  cases,
  loading,
  filtered = false,
  tab = "",
}: {
  cases: Case[];
  loading: boolean;
  filtered?: boolean;
  tab?: string;
}) {
  if (loading)
    return (
      <div role="status" className="space-y-4 p-5">
        <span className="sr-only">Loading cases</span>
        {[82, 73, 88].map((n) => (
          <div key={n} style={{ width: n + "%" }} className="h-12 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  if (!cases.length)
    return (
      <div className="flex flex-col items-center gap-3 px-5 py-14 text-center">
        <FolderOpen className="text-brand" size={32} strokeWidth={1.4} />
        <h3 className="text-lg font-medium">
          {filtered ? "No matches" : "Your first case starts here"}
        </h3>
        <p className="max-w-sm text-sm text-muted-foreground">
          {filtered
            ? "Try another name, matter type or stage."
            : "Create a case to keep the parties, documents and drafts together."}
        </p>
        {!filtered && (
          <Link className={buttonVariants({ variant: "outline" })} href="/dashboard/cases/new">
            Create a case
          </Link>
        )}
      </div>
    );
  return (
    <ul className="divide-y">
      {cases.map((c) => (
        <li key={c.id}>
          <Link
            className="group flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-4 hover:bg-muted/60 sm:px-6"
            href={"/dashboard/cases/" + c.id + (tab ? "?tool=" + tab : "")}
          >
            <Folder size={19} className="hidden shrink-0 text-brand sm:block" />
            <div className="min-w-0 basis-full sm:flex-1">
              <p className="text-sm font-medium break-words group-hover:text-primary">{c.case_title}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {[c.client_name, c.case_number, c.matter_type.replaceAll("_", " ")]
                  .filter(Boolean)
                  .join("  ·  ")}
              </p>
            </div>
            <Badge
              variant="secondary"
              className={"rounded-full capitalize " + STAGE_COLORS[c.current_stage]}
            >
              {c.current_stage.replaceAll("_", " ")}
            </Badge>
            <time
              className="ml-auto text-right text-xs text-muted-foreground sm:w-24"
              dateTime={c.updated_at}
            >
              {new Date(c.updated_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </time>
            <ArrowUpRight className="text-muted-foreground group-hover:text-primary" size={15} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
