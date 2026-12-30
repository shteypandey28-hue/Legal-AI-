"use client";
import { Suspense, useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  Library,
  Search,
  Bookmark,
  ArrowLeft,
  Sparkles,
  NotebookPen,
  Send,
  Loader2,
  Link as LinkIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ResearchCopy } from "@/components/research-copy";
import Link from "next/link";
import { usePreference, libraryModes, useReadingSize } from "@/components/reading-preference";
import { aiApi, libraryApi, type LibraryItem, type LibraryNote } from "@/lib/api";
import type { ChatMessage } from "@/types";
import { toast } from "sonner";
function Notes({ id }: { id: number }) {
  const [notes, setNotes] = useState<LibraryNote[]>(),
    [text, setText] = useState(""),
    [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    libraryApi
      .getNotes(id)
      .then(setNotes)
      .catch(() => setFailed(true));
  }, [id]);
  return (
    <div className="space-y-4">
      <h2 className="font-semibold">Private notes</h2>
      {failed ? (
        <p role="alert">Notes unavailable. Reopen this source to retry.</p>
      ) : !notes ? (
        <p role="status">Loading notes…</p>
      ) : (
        <>
          <Textarea
            value={text}
            aria-label="Private note"
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a note about this source…"
            disabled={busy}
          />
          <Button
            disabled={busy || !text.trim()}
            onClick={async () => {
              setBusy(true);
              try {
                const note = await libraryApi.addNote(id, text.trim());
                setNotes([note, ...notes]);
                setText("");
              } catch {
                toast.error("Could not save the note.");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Saving…" : "Save note"}
          </Button>
          {notes.map((n) => (
            <div key={n.id} className="border-t pt-3 text-sm">
              <time className="text-xs text-muted-foreground">
                {new Date(n.created_at).toLocaleDateString("en-IN")}
              </time>
              <p className="mt-2 break-words whitespace-pre-wrap">{n.note_content}</p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
function Research({ item }: { item: LibraryItem }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]),
    [question, setQuestion] = useState(""),
    [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);
  const source = item.authoritative_text.slice(0, 18000);
  return (
    <div className="space-y-4">
      <h2 className="font-semibold">Research this source</h2>
      <p className="rounded-lg bg-accent p-3 text-xs leading-5 text-accent-foreground">
        AI answers and citations require verification. Keep private case details out of general research.
        {source.length < item.authoritative_text.length &&
          " Only the first 18,000 characters are included."}
      </p>
      {!messages.length &&
        ["Explain this text in plain language.", "Which conditions and exceptions appear here?"].map(
          (q) => (
            <button
              className="block w-full rounded-lg border p-3 text-left text-sm hover:bg-muted"
              key={q}
              onClick={() => setQuestion(q)}
            >
              {q}
            </button>
          ),
        )}
      <div className="space-y-4" aria-live="polite">
        {messages.map((m, i) => (
          <div
            key={i}
            className={m.role === "user" ? "rounded-lg bg-muted p-3" : "border-l-2 border-primary pl-3"}
          >
            <p className="eyebrow mb-2">{m.role === "user" ? "You" : "AI analysis · unverified"}</p>
            <ResearchCopy>{m.content}</ResearchCopy>
          </div>
        ))}
        {busy && (
          <p role="status" className="text-sm">
            Reading source…
          </p>
        )}
        <div ref={end} />
      </div>
      <form
        className="sticky bottom-0 space-y-2 bg-card py-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!question.trim() || busy) return;
          setBusy(true);
          const user: ChatMessage = { role: "user", content: question.trim() };
          setMessages([...messages, user]);
          setQuestion("");
          try {
            const result = await aiApi.assistantChat({
              message:
                "Answer only from the following library excerpt. Quote supporting words, distinguish analysis from the text and say if the excerpt cannot answer. Do not invent citations.\nSource: " +
                item.title +
                "\nExcerpt:\n" +
                source +
                "\nQuestion: " +
                user.content,
              conversation_history: messages.slice(-4),
            });
            setMessages([...messages, user, { role: "assistant", content: result.response }]);
          } catch {
            setMessages(messages);
            setQuestion(user.content);
            toast.error("Research request failed. Try again.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <Textarea
          aria-label="Research question"
          placeholder="Ask about this text…"
          disabled={busy}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <Button disabled={busy || !question.trim()} type="submit">
          <Send />
          Ask AI
        </Button>
      </form>
    </div>
  );
}
function Reader({
  item,
  saved,
  toggle,
  busy,
  back,
}: {
  item: LibraryItem;
  saved: boolean;
  toggle: () => void;
  busy: boolean;
  back: () => void;
}) {
  const [panel] = usePreference("source-panel", libraryModes);
  const [view, setView] = useState<"read" | "notes" | "research">(
    panel === "Notes" ? "notes" : panel === "Research" ? "research" : "read",
  );
  const { size } = useReadingSize();
  const side = useRef<HTMLDivElement>(null);
  function show(tab: typeof view) {
    setView(view === tab ? "read" : tab);
    if (view !== tab) requestAnimationFrame(() => side.current?.scrollIntoView({ block: "nearest" }));
  }
  return (
    <section className="min-w-0 flex-1 overflow-y-auto bg-background">
      <div className="source-actions sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b bg-card px-3 py-2">
        <Button variant="ghost" size="sm" onClick={back} className="md:hidden">
          <ArrowLeft className="max-md:hidden" />
          Browse
        </Button>
        <Button
          size="sm"
          variant={saved ? "secondary" : "ghost"}
          disabled={busy}
          aria-pressed={saved}
          aria-label={saved ? "Remove bookmark" : "Bookmark source"}
          title={saved ? "Remove bookmark" : "Bookmark source"}
          onClick={toggle}
        >
          <Bookmark fill={saved ? "currentColor" : "none"} />
          <span className="hidden lg:inline">{saved ? "Saved" : "Save"}</span>
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Copy link"
          title="Copy link"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                location.origin + "/dashboard/library?item=" + item.id,
              );
              toast.success("Link copied. Sign-in is required.");
            } catch {
              toast.error("Clipboard unavailable.");
            }
          }}
        >
          <LinkIcon />
        </Button>
        <Button
          variant={view === "notes" ? "secondary" : "ghost"}
          size="sm"
          className="ml-auto"
          aria-pressed={view === "notes"}
          onClick={() => show("notes")}
        >
          <NotebookPen className="max-md:hidden" />
          Notes
        </Button>
        <Button
          variant={view === "research" ? "secondary" : "default"}
          size="sm"
          aria-pressed={view === "research"}
          onClick={() => show("research")}
        >
          <Sparkles className="max-md:hidden" />
          Ask AI
        </Button>
      </div>
      <div className="flex min-h-full flex-col-reverse justify-end xl:flex-row">
        <article className="mx-auto min-w-0 max-w-3xl flex-1 px-5 py-8 [overflow-wrap:anywhere] sm:px-9 lg:py-12">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span className="eyebrow text-brand">
              {item.category} {item.sub_category && " · " + item.sub_category}
            </span>
            <span className="rounded-md border px-2 py-1 text-xs text-muted-foreground">
              {item.status}
            </span>
          </div>
          <h1 className="font-legal text-3xl leading-tight lg:text-4xl">{item.title}</h1>
          <dl className="mt-5 space-y-2">
            {Object.entries(item.metadata_json ?? {}).map(([key, v]) =>
              typeof v === "string" || typeof v === "number" ? (
                <div key={key} className="text-sm">
                  <dt className="inline capitalize text-muted-foreground">
                    {key.replaceAll("_", " ")} ·{" "}
                  </dt>
                  <dd className="inline">{v}</dd>
                </div>
              ) : null,
            )}
          </dl>
          <h2 className="eyebrow mt-7 mb-4 flex items-center gap-2 border-t pt-6">
            <BookOpen size={16} />
            Source text
          </h2>
          <div className="legal-copy whitespace-pre-wrap" style={{ fontSize: size }}>
            {item.authoritative_text}
          </div>
          <p className="mt-6 text-xs leading-5 text-muted-foreground">
            Check the original publication and current amendments before citing this entry.
          </p>
          {item.ai_explanation && (
            <section className="mt-8 rounded-xl border border-primary/20 bg-accent/60 p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary">
                <Sparkles size={16} />
                AI explanation · unverified
              </h2>
              <ResearchCopy>{item.ai_explanation}</ResearchCopy>
            </section>
          )}
        </article>
        <div
          ref={side}
          hidden={view === "read"}
          className="scroll-mt-24 border-b bg-card p-5 xl:sticky xl:top-14 xl:h-[calc(100dvh-8rem)] xl:w-80 xl:shrink-0 xl:overflow-y-auto xl:border-l"
        >
          <div hidden={view !== "notes"}>
            <Notes id={item.id} />
          </div>
          <div hidden={view !== "research"}>
            <Research item={item} />
          </div>
        </div>
      </div>
    </section>
  );
}
function LibraryWorkspace({ id }: { id: number }) {
  const [items, setItems] = useState<LibraryItem[]>(),
    [active, setActive] = useState<LibraryItem>(),
    [bookmarks, setBookmarks] = useState<LibraryItem[]>(),
    [recent, setRecent] = useState<LibraryItem[]>([]);
  const [scope, setScope] = useState("All"),
    [category, setCategory] = useState(""),
    [query, setQuery] = useState(""),
    [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false),
    [retry, setRetry] = useState(0),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    libraryApi
      .getBookmarks()
      .then(setBookmarks)
      .catch(() => toast.error("Bookmarks unavailable."));
    if (id)
      libraryApi
        .get(id)
        .then(setActive)
        .catch(() => toast.error("Source unavailable."));
  }, [id]);
  useEffect(() => {
    let current = true;
    const timer = setTimeout(
      () => {
        libraryApi
          .list(category || undefined, query.trim() || undefined)
          .then((rows) => {
            if (current) {
              setItems(rows);
              setFailed(false);
            }
          })
          .catch(() => {
            if (current) setFailed(true);
          })
          .finally(() => {
            if (current) setLoading(false);
          });
      },
      query ? 270 : 0,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [category, query, retry]);
  const selected = active ?? items?.[0];
  const saved = bookmarks?.some((b) => b.id === selected?.id) ?? false;
  const rows =
    scope === "All"
      ? (items ?? [])
      : (scope === "Saved" ? (bookmarks ?? []) : recent).filter(
          (i) =>
            (!category || i.category === category) &&
            (i.title + " " + i.authoritative_text).toLowerCase().includes(query.trim().toLowerCase()),
        );
  return (
    <div className="flex workspace-height overflow-hidden">
      <aside
        className={
          "library-nav w-full shrink-0 flex-col border-r bg-card md:flex md:w-72 xl:w-80 " +
          (active ? "hidden" : "flex")
        }
      >
        <div className="space-y-4 border-b p-4">
          <h1 className="flex items-center gap-2 text-lg font-semibold">
            <Library size={20} className="text-brand" />
            Legal Library
          </h1>
          <Link
            href="/dashboard/library/books"
            className="flex items-center gap-3 rounded-lg border border-primary/20 bg-accent px-3 py-3 text-accent-foreground hover:border-primary"
          >
            <BookOpen size={20} />
            <span className="text-sm font-medium">
              Reference books
              <span className="block text-xs font-normal">Constitution, Acts &amp; court rules →</span>
            </span>
          </Link>
          <div className="relative">
            <Search className="absolute top-3 left-3 text-muted-foreground" size={16} />
            <Input
              value={query}
              aria-label="Search legal texts"
              onChange={(e) => {
                setLoading(true);
                setQuery(e.target.value);
              }}
              placeholder="Search titles and text"
              className="pl-9"
            />
          </div>
          <select
            className="h-10 w-full rounded-lg border bg-card px-2 text-sm"
            value={category}
            aria-label="Category"
            onChange={(e) => {
              setLoading(true);
              setCategory(e.target.value);
            }}
          >
            <option value="">All categories</option>
            {[
              "Constitution",
              "Act",
              "Rule",
              "Government Order",
              "Judgment",
              "Legal Principle",
              "Legal Procedure",
            ].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <div className="flex gap-1">
            {["All", "Saved", "Recent"].map((s) => (
              <Button
                key={s}
                variant={scope === s ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={scope === s}
                onClick={() => setScope(s)}
              >
                {s}
              </Button>
            ))}
          </div>
        </div>
        <div className="min-h-0 flex-1 space-y-1 overflow-auto p-2">
          {failed && scope === "All" ? (
            <Button variant="outline" onClick={() => setRetry(retry + 1)}>
              Retry loading sources
            </Button>
          ) : loading && scope === "All" ? (
            <Loader2 aria-label="Loading sources" className="m-5 animate-spin" />
          ) : !rows.length ? (
            <p className="p-4 text-sm text-muted-foreground">
              {scope === "Saved" && !bookmarks ? "Bookmarks unavailable." : "No sources in this view."}
            </p>
          ) : (
            rows.map((i) => (
              <button
                key={i.id}
                onClick={() => {
                  setActive(i);
                  setRecent((old) => [i, ...old.filter((x) => x.id !== i.id)].slice(0, 12));
                }}
                aria-current={selected?.id === i.id}
                className="block w-full rounded-lg p-3 text-left hover:bg-muted aria-[current=true]:bg-accent aria-[current=true]:text-accent-foreground"
              >
                <span className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                  {i.category}
                  {bookmarks?.some((b) => b.id === i.id) && <Bookmark size={13} />}
                </span>
                <span className="text-sm leading-5 font-medium">{i.title}</span>
              </button>
            ))
          )}
        </div>
      </aside>
      {selected ? (
        <Reader
          key={selected.id}
          item={selected}
          saved={saved}
          busy={busy || !bookmarks}
          back={() => setActive(undefined)}
          toggle={async () => {
            if (!bookmarks) return;
            setBusy(true);
            try {
              await libraryApi.toggleBookmark(selected.id);
              setBookmarks(
                saved ? bookmarks.filter((b) => b.id !== selected.id) : [selected, ...bookmarks],
              );
            } catch {
              toast.error("Could not update bookmark.");
            } finally {
              setBusy(false);
            }
          }}
        />
      ) : (
        <div className="hidden flex-1 place-items-center text-muted-foreground md:grid">
          {loading ? "Loading library…" : "Select a source to read."}
        </div>
      )}
    </div>
  );
}
export default function LegalKnowledgeLibrary() {
  return (
    <Suspense>
      <LibraryRoute />
    </Suspense>
  );
}
function LibraryRoute() {
  const id = Number(useSearchParams().get("item"));
  return <LibraryWorkspace key={id} id={id} />;
}
