"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  FileText,
  Search,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useReadingSize } from "@/components/reading-preference";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/lib/auth-store";
import { constitutionUrl } from "@/lib/books";
import index from "@/lib/constitution-index.json";

// The page references belong to the 1 May 2026 PDF, including omitted provisions.
const articles = new Map(
  Object.entries(index).flatMap(([page, numbers]) => numbers.map((id) => [id, Number(page)] as const)),
);
const pdf = "/data/constitution-2026.pdf";
const shortcuts = ["14", "16", "21", "32", "226", "227", "309", "310", "311", "320", "323A"];
type Page = { title: string; content: string };
export default function Constitution() {
  const userId = useAuthStore((s) => s.user?.id);
  const key = "lexdraft-constitution-2026-" + userId;
  const [pages, setPages] = useState<Page[]>([]),
    [page, setPage] = useState(32),
    [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState<number[]>([]);
  const [query, setQuery] = useState(""),
    [article, setArticle] = useState("");
  const [tools, setTools] = useState(false);
  const [showPdf, setShowPdf] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const { size, setSize } = useReadingSize();
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/data/constitution.json", { signal: ctrl.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const data: Page[] = await r.json();
        if (data.length !== 402 || data.some((v, i) => v.title !== "Page " + (i + 1))) throw new Error();
        setPages(data);
        try {
          const stored = JSON.parse(localStorage.getItem(key) || "[]");
          if (Array.isArray(stored))
            setSaved(stored.filter((n) => Number.isInteger(n) && n > 0 && n <= data.length));
        } catch {
          /* Invalid bookmark data does not prevent reading. */
        }
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setFailed(true);
      });
    return () => ctrl.abort();
  }, [key]);
  const term = query.trim().replace(/\s+/g, " ");
  const matches = useMemo(
    () =>
      term
        ? pages.flatMap(({ content }, i) =>
            content.replace(/\s+/g, " ").toLowerCase().includes(term.toLowerCase()) ? [i + 1] : [],
          )
        : [],
    [term, pages],
  );
  function go(n: number, id = "") {
    if (n < 1 || n > 402) return;
    setPage(n);
    setTools(false);
    setArticle(id);
    area.current?.scrollTo({ top: 0 });
  }
  function jump(direction: number) {
    const target =
      direction === 1
        ? (matches.find((n) => n > page) ?? matches[0])
        : (matches
            .slice()
            .reverse()
            .find((n) => n < page) ?? matches[matches.length - 1]);
    if (target) go(target);
  }
  function toggle() {
    const next = saved.includes(page)
      ? saved.filter((n) => n !== page)
      : [...saved, page].sort((a, b) => a - b);
    localStorage.setItem(key, JSON.stringify(next));
    setSaved(next);
  }
  const needle = article
    ? article === "371I"
      ? "371-I."
      : article === "243ZI"
        ? "243 ZI."
        : article + "."
    : term;
  const text = pages[page - 1]?.content.replace(/\s+/g, " ") || "";
  const chunks = needle
    ? text.split(new RegExp("(" + needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"))
    : [text];
  useEffect(() => {
    area.current?.querySelector("mark")?.scrollIntoView({ block: "center" });
  }, [page, article, showPdf]);
  return (
    <div className="mx-auto flex workspace-height max-w-[1440px] flex-col overflow-y-auto">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b bg-card p-2 md:p-4">
        <Link
          className={buttonVariants({ variant: "outline", size: "sm" })}
          href="/dashboard/library/books"
        >
          <ArrowLeft />
          Books
        </Link>
        <div className="min-w-0 flex-1 basis-40">
          <h1 className="font-legal text-lg md:text-2xl">The Constitution of India</h1>
          <a
            href={constitutionUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            Legislative Department · 1 May 2026 <ArrowUpRight size={13} />
          </a>
        </div>
        <Button size="sm" variant={tools ? "secondary" : "outline"} className="md:hidden"
          aria-expanded={tools} aria-controls="reader-search" onClick={() => setTools(!tools)}>
          <Search /> Search & index
        </Button>
        <Button size="sm" variant="outline" aria-pressed={showPdf} onClick={() => { setTools(false); setShowPdf(!showPdf); }}>
          <FileText />
          {showPdf ? "Read text" : "View PDF"}
        </Button>
        <a
          href={pdf + "#page=" + page}
          className="text-sm text-primary hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          Open PDF ↗
        </a>
      </div>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside id="reader-search" className={`shrink-0 space-y-3 overflow-auto border-b bg-card p-3 max-md:max-h-[42dvh] md:w-64 md:border-r md:p-4 xl:w-72 ${tools ? "" : "max-md:hidden"}`}>
          <div className="flex gap-1">
            <Input
              aria-label="Search Constitution"
              placeholder="Search text…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setArticle("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && matches.length) go(matches[0]);
              }}
            />
            <Button
              variant="secondary"
              aria-label="First matching page"
              disabled={!matches.length}
              size="icon"
              onClick={() => go(matches[0])}
            >
              <Search />
            </Button>
          </div>
          {term && (
            <div className="flex items-center justify-between text-sm" role="status">
              <span>{matches.length} matching pages</span>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={!matches.length}
                onClick={() => jump(-1)}
                aria-label="Previous result"
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={!matches.length}
                onClick={() => jump(1)}
                aria-label="Next result"
              >
                <ChevronRight />
              </Button>
            </div>
          )}
          <select
            aria-label="Jump to article"
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
            value={article}
            onChange={(e) => {
              const id = e.target.value;
              go(articles.get(id) ?? 32, id);
            }}
          >
            <option value="">Preamble &amp; article index</option>
            {Array.from(articles, ([id, p]) => (
              <option key={id} value={id}>
                Article {id} · p. {p}
              </option>
            ))}
          </select>
          <div className="hidden space-y-3 md:block">
            <p className="eyebrow">Service matters</p>
            <div className="flex flex-wrap gap-1.5">
              {shortcuts.map((id) => (
                <Button
                  key={id}
                  size="sm"
                  variant={article === id ? "secondary" : "outline"}
                  aria-label={"Article " + id}
                  onClick={() => go(articles.get(id)!, id)}
                >
                  {id}
                </Button>
              ))}
            </div>
            <hr />
            <p className="text-xs leading-5 text-muted-foreground">
              Index entries include omitted provisions. Extracted text may merge footnotes. Check the PDF
              before citing.
            </p>
          </div>
          {!!saved.length && (
            <select
              aria-label="Bookmarks on this device"
              className="h-9 w-full rounded-lg border bg-card px-2 text-sm"
              value=""
              onChange={(e) => go(Number(e.target.value))}
            >
              <option value="">Saved pages ({saved.length})</option>
              {saved.map((n) => (
                <option key={n} value={n}>
                  Page {n}
                </option>
              ))}
            </select>
          )}
        </aside>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-1 border-b bg-card p-1 text-sm">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => go(page - 1)}
            >
              <ChevronLeft />
            </Button>
            <form
              key={page}
              onSubmit={(e) => {
                e.preventDefault();
                go(Number(new FormData(e.currentTarget).get("page")));
              }}
            >
              <input
                className="h-8 w-16 rounded-md border bg-background text-center"
                name="page"
                type="number"
                aria-label="PDF page number"
                defaultValue={page}
                min="1"
                max="402"
                required
              />
            </form>
            <span>/ 402</span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Next page"
              disabled={page >= 402}
              onClick={() => go(page + 1)}
            >
              <ChevronRight />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              title="Save page on this device"
              aria-label="Save page"
              aria-pressed={saved.includes(page)}
              disabled={!pages.length}
              onClick={toggle}
            >
              <Bookmark fill={saved.includes(page) ? "currentColor" : "none"} />
            </Button>
            {!showPdf && (
              <select
                aria-label="Reading size"
                className="h-8 rounded-lg border bg-card px-1"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
              >
                {[16, 18, 20, 22].map((n) => (
                  <option key={n} value={n}>
                    {n} px
                  </option>
                ))}
              </select>
            )}
          </div>
          {showPdf ? (
            <iframe
              className="min-h-36 w-full flex-1"
              title="Constitution PDF"
              key={page}
              src={pdf + "#page=" + page}
            />
          ) : (
            <div className="min-h-36 flex-1 overflow-y-auto p-2 sm:p-5" ref={area}>
              <article className="panel mx-auto max-w-[800px] bg-paper p-5 sm:p-10">
                <p className="eyebrow mb-5" role="status">
                  PDF page {page} · Extracted text
                </p>
                <p className="mb-4 text-xs text-muted-foreground md:hidden">
                  Check footnotes and formatting in the PDF before citing.
                </p>
                {failed ? (
                  <p role="alert">Could not load extracted text. Open the PDF above.</p>
                ) : !text ? (
                  <p role="status">Loading text…</p>
                ) : (
                  <p className="legal-copy" style={{ fontSize: size }}>
                    {chunks.map((chunk, i) =>
                      i % 2 ? (
                        <mark key={i} className="rounded-sm bg-brand/20 text-foreground">
                          {chunk}
                        </mark>
                      ) : (
                        chunk
                      ),
                    )}
                  </p>
                )}
              </article>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
