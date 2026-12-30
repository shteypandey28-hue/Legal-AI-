"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ArrowLeft, ArrowUpRight, ChevronRight, LibraryBig, Search } from "lucide-react";
import { books } from "@/lib/books";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";

function PublisherReader({ book, back }: { book: (typeof books)[number]; back: () => void }) {
  const [url, setUrl] = useState(""),
    [error, setError] = useState(false),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    let objectUrl = "";
    fetch("/api/books?id=" + book.id, { signal: abort.signal })
      .then(async (r) => {
        if (!r.ok || r.headers.get("content-type") !== "application/pdf") throw new Error();
        const pdf = await r.blob();
        if (!abort.signal.aborted) {
          objectUrl = URL.createObjectURL(pdf);
          setUrl(objectUrl);
        }
      })
      .catch(() => {
        if (!abort.signal.aborted) setError(true);
      });
    return () => {
      abort.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [book.id, attempt]);
  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b bg-card p-4">
        <Button variant="outline" onClick={back}>
          <ArrowLeft />
          Books
        </Button>
        <div className="min-w-0 flex-1 basis-60">
          <h1 className="font-semibold">{book.title}</h1>
          <p className="text-sm text-muted-foreground">{book.publisher} · Check applicable amendments</p>
        </div>
        <a
          href={book.url}
          rel="noreferrer"
          target="_blank"
          className={buttonVariants({ variant: "outline" })}
        >
          Open publisher PDF
          <ArrowUpRight />
        </a>
      </header>
      {url ? (
        <iframe
          referrerPolicy="no-referrer"
          title={book.title}
          src={url}
          className="min-h-0 w-full flex-1 border-0"
        />
      ) : (
        <div className="m-auto max-w-lg space-y-4 p-6 text-center" role="status">
          {error ? (
            <>
              <BookOpen className="mx-auto text-muted-foreground" size={32} />
              <h2 className="text-lg font-semibold">PDF unavailable in the reader</h2>
              <p className="text-sm text-muted-foreground">
                Try again or connect directly to {book.publisher} in your browser. If the publisher blocks
                embedding, use Open publisher PDF above.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <Button onClick={() => setUrl(book.url)}>Load from publisher</Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setError(false);
                    setAttempt(attempt + 1);
                  }}
                >
                  Try again
                </Button>
              </div>
            </>
          ) : (
            <p>Opening the publisher’s PDF…</p>
          )}
        </div>
      )}
    </div>
  );
}
export default function Books() {
  const [query, setQuery] = useState(""),
    [active, setActive] = useState<(typeof books)[number]>();
  const filtered = books.filter((b) =>
    [b.title, b.group, b.publisher, b.id].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (active) return <PublisherReader book={active} back={() => setActive(undefined)} />;
  return (
    <div className="page max-w-6xl">
      <Link
        href="/dashboard/library"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft size={16} />
        Legal Library
      </Link>
      <div>
        <h1 className="page-title">Reference books</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Selected sources for service matters. Check jurisdiction, current amendments and court directions
          before relying on a text.
        </p>
      </div>
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-xl border bg-accent p-6 text-accent-foreground sm:p-8">
        <div className="flex items-center gap-6">
          <div className="hidden h-32 w-24 items-center justify-center rounded-r-lg border-l-8 border-primary-foreground/20 bg-primary text-primary-foreground shadow-md sm:flex">
            <LibraryBig size={37} strokeWidth={1.4} />
          </div>
          <div>
            <p className="eyebrow mb-2 text-accent-foreground">Legislative Department · 1 May 2026</p>
            <h2 className="font-legal text-3xl">The Constitution of India</h2>
            <p className="mt-2 text-sm">402 pages · Article index · Searchable text and PDF</p>
          </div>
        </div>
        <Link href="/dashboard/library/constitution" className={buttonVariants()}>
          <BookOpen />
          Read Constitution
        </Link>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Acts and rules</h2>
        <div className="relative w-full sm:w-80">
          <Search className="absolute top-3 left-3 text-muted-foreground" size={16} />
          <Input
            aria-label="Search Acts and rules"
            placeholder="Search Acts and rules"
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="panel divide-y overflow-hidden">
        {!filtered.length && <p className="p-6 text-sm">No matching titles. Try another title or year.</p>}
        {filtered.map((book) => (
          <button
            key={book.id}
            onClick={() => setActive(book)}
            className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-muted"
          >
            <BookOpen className="shrink-0 text-primary" size={19} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">{book.title}</span>
              <span className="text-xs text-muted-foreground">
                {book.group} · {book.publisher}
              </span>
            </span>
            <ChevronRight className="shrink-0 text-muted-foreground" size={16} />
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        Acts and rules load from publisher websites when opened.{" "}
        <a
          className="text-primary underline"
          target="_blank"
          rel="noreferrer"
          href="https://www.allahabadhighcourt.in/publications.html"
        >
          See the High Court’s publications
        </a>
      </p>
    </div>
  );
}
