"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, FileText, Clock, FolderOpen } from "lucide-react";
import { casesApi } from "@/lib/api";
import { MATTER_TYPES, CASE_STAGES, STAGE_COLORS } from "@/lib/constants";
import type { Case } from "@/types";

export default function CasesListPage() {
  const [cases, setCases] = useState<Case[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [matterFilter, setMatterFilter] = useState("");
  const [stageFilter, setStageFilter] = useState("");

  const loadCases = async () => {
    setLoading(true);
    try {
      const data = await casesApi.list({
        search: search || undefined,
        matter_type: matterFilter || undefined,
        stage: stageFilter || undefined,
      });
      setCases(data.cases);
      setTotal(data.total);
    } catch (err) {
      console.error("Failed to load cases:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, [matterFilter, stageFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadCases();
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Cases</h1>
          <p className="text-sm text-muted-foreground mt-1">{total} total cases</p>
        </div>
        <Link href="/dashboard/cases/new">
          <Button className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white border-0">
            <Plus className="mr-2 h-4 w-4" />
            New Case
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search cases by title, client name, or case number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </form>
        <Select value={matterFilter} onValueChange={(v) => setMatterFilter(v || "")}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Matter Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {MATTER_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={stageFilter} onValueChange={(v) => setStageFilter(v || "")}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Stage" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stages</SelectItem>
            {CASE_STAGES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Case List */}
      {loading ? (
        <div className="text-center py-20 text-muted-foreground">Loading cases...</div>
      ) : cases.length === 0 ? (
        <div className="text-center py-20">
          <FolderOpen className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No cases found</h3>
          <p className="text-muted-foreground mb-6">
            {search || matterFilter || stageFilter
              ? "Try adjusting your filters"
              : "Create your first case to get started"}
          </p>
          <Link href="/dashboard/cases/new">
            <Button className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0">
              <Plus className="mr-2 h-4 w-4" />
              Create Case
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {cases.map((c) => (
            <Link key={c.id} href={`/dashboard/cases/${c.id}`}>
              <Card className="border-border/50 bg-card/50 hover:bg-card/80 transition-all duration-200 cursor-pointer group">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-11 w-11 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0 group-hover:bg-amber-500/20 transition-colors">
                      <FileText className="h-5 w-5 text-amber-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold group-hover:text-amber-500 transition-colors">
                        {c.case_title}
                      </h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span>{c.client_name}</span>
                        <span>•</span>
                        <span>{c.matter_type.replace(/_/g, " ")}</span>
                        {c.case_number && (
                          <>
                            <span>•</span>
                            <span>{c.case_number}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant="secondary"
                      className={STAGE_COLORS[c.current_stage] || ""}
                    >
                      {c.current_stage.replace(/_/g, " ")}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(c.updated_at).toLocaleDateString("en-IN")}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
