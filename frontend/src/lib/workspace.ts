import { casesApi } from "./api";
import type { Case } from "@/types";
import { LayoutDashboard, FolderOpen, BookOpen, Files, Settings, Plus } from "lucide-react";
export const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/cases", label: "My cases", icon: FolderOpen },
  { href: "/dashboard/library", label: "Legal Library", icon: BookOpen },
  { href: "/dashboard/settings/templates", label: "Court templates", icon: Files },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
  { href: "/dashboard/cases/new", label: "New case", icon: Plus },
  { href: "/dashboard/library/books", label: "Reference books", icon: BookOpen },
  { href: "/dashboard/library/constitution", label: "Constitution of India", icon: BookOpen },
  { href: "/dashboard/pricing", label: "Pricing & plans", icon: Settings },
];
// Keep names, case numbers and search terms out of URLs and access logs.
export async function loadCases(signal: AbortSignal) {
  const result: Case[] = [];
  for (let page = 1; !signal.aborted; page++) {
    const data = await casesApi.list({ page, page_size: 100 }, signal);
    result.push(...data.cases);
    if (result.length >= data.total || !data.cases.length) break;
  }
  return result;
}
export function matchesCase(item: Case, query: string) {
  return [item.client_name, item.case_title, item.case_number].some((v) =>
    v?.toLowerCase().includes(query.trim().toLowerCase()),
  );
}
