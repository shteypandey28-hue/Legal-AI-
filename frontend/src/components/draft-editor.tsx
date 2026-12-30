"use client";
import { useRef, useState, useLayoutEffect } from "react";
import {
  Bold,
  Heading1,
  Heading2,
  ListOrdered,
  Eye,
  FilePenLine,
  Undo2,
  Redo2,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Search,
  X,
  ArrowDown,
  ArrowUp,
} from "lucide-react";
import Markdown from "react-markdown";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useReadingSize } from "./reading-preference";

export type Draft = {
  content: string;
  title: string;
  documentType: string;
  ai: boolean;
};
export function useDraft() {
  const [draft, setDraft] = useState<Draft>({
    content: "",
    title: "Untitled Draft",
    documentType: "writ_petition",
    ai: false,
  });
  const [past, setPast] = useState<Draft[]>([]),
    [future, setFuture] = useState<Draft[]>([]);
  const last = useRef(0);
  function update(change: Partial<Draft>, typing = false) {
    const now = Date.now();
    if (!typing || now - last.current > 650) setPast([...past.slice(-49), draft]);
    last.current = typing ? now : 0;
    setFuture([]);
    setDraft({ ...draft, ...change });
  }
  function undo() {
    setPast(past.slice(0, -1));
    setFuture([...future, draft]);
    last.current = 0;
    setDraft(past[past.length - 1]);
  }
  function redo() {
    setFuture(future.slice(0, -1));
    setPast([...past, draft]);
    last.current = 0;
    setDraft(future[future.length - 1]);
  }
  return {
    draft,
    update,
    undo: past.length ? undo : undefined,
    redo: future.length ? redo : undefined,
  };
}
type Props = {
  editor: ReturnType<typeof useDraft>;
  feedback: string;
  focus: boolean;
  toggleFocus: () => void;
  save: () => void;
  canSave: boolean;
};
export function DraftEditor({ editor, feedback, focus, toggleFocus, save, canSave }: Props) {
  const {
    draft: { title, content: text, ai },
    update,
    undo,
    redo,
  } = editor;
  const [preview, setPreview] = useState(ai);
  const [find, setFind] = useState(false),
    [query, setQuery] = useState(""),
    [match, setMatch] = useState(-1),
    [replacement, setReplacement] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const ref = useRef<HTMLTextAreaElement>(null),
    scroll = useRef<HTMLDivElement>(null);
  const { size } = useReadingSize();
  const [zoom, setZoom] = useState(size);
  const matches = query
    ? Array.from(
        text.matchAll(new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")),
        (m) => m.index,
      )
    : [];
  const [searchedText, setSearchedText] = useState("");
  const current = searchedText === text && match < matches.length ? match : -1;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    function fit() {
      if (el) {
        el.style.height = "auto";
        el.style.height = el.scrollHeight + "px";
      }
    }
    fit();
    let width = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth !== width) {
        width = el.clientWidth;
        fit();
      }
    });
    if (el.parentElement) observer.observe(el.parentElement);
    return () => observer.disconnect();
  }, [text, preview, zoom]);
  function edit(start?: number, end = start) {
    setPreview(false);
    requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.focus({ preventScroll: true });
      if (start === undefined) return;
      el.setSelectionRange(start, end ?? start);
      const container = scroll.current;
      if (!container) return;
      // Mirror the wrapped lines up to the selection without changing the editable value.
      const measure = document.createElement("div");
      measure.className = "legal-copy whitespace-pre-wrap [overflow-wrap:break-word]";
      measure.style.cssText =
        "position:absolute;visibility:hidden;width:" + el.clientWidth + "px;font-size:" + zoom + "px";
      measure.textContent = text.slice(0, start) + "\u200b";
      el.parentElement?.appendChild(measure);
      container.scrollTop +=
        el.getBoundingClientRect().top -
        container.getBoundingClientRect().top +
        measure.offsetHeight -
        container.clientHeight * 0.4;
      measure.remove();
    });
  }
  function jump(n: number) {
    if (!matches.length) return;
    const i = (n + matches.length) % matches.length;
    setSearchedText(text);
    setMatch(i);
    edit(matches[i], matches[i] + query.length);
  }
  function closeFind() {
    setFind(false);
    setMatch(-1);
    setQuery("");
    setReplacement("");
    setSearchedText("");
    ref.current?.focus({ preventScroll: true });
  }
  function replaceMatch() {
    const start = matches[current];
    if (start === undefined || !replacement) return;
    update({
      content: text.slice(0, start) + replacement + text.slice(start + query.length),
    });
    setMatch(-1);
    edit(start, start + replacement.length);
  }
  function format(mark: string) {
    const el = ref.current;
    if (!el) return;
    const start = mark === "**" ? el.selectionStart : text.slice(0, el.selectionStart).lastIndexOf("\n") + 1;
    const end = el.selectionEnd;
    const selected = text.slice(start, end);
    const result =
      mark === "**"
        ? "**" + (selected || "Bold text") + "**"
        : selected
            .split("\n")
            .map(
              (line, i) =>
                (mark === "list" ? String(i + 1) + ". " : mark) + line.replace(/^(#{1,2} |\d+\. )/, ""),
            )
            .join("\n");
    update({ content: text.slice(0, start) + result + text.slice(end) });
    edit(start + (mark === "**" ? 2 : result.length), start + result.length - (mark === "**" ? 2 : 0));
  }
  return (
    <div
      className="draft-editor flex h-full min-w-0 flex-col"
      onKeyDown={(e) => {
        if (e.key === "Escape" && find) {
          closeFind();
          return;
        }
        if (!(e.ctrlKey || e.metaKey)) return;
        const key = e.key.toLowerCase();
        if (key === "f") {
          e.preventDefault();
          setFind(true);
          search.current?.select();
          return;
        }
        if (key === "s") {
          e.preventDefault();
          if (canSave) save();
        }
        if (e.target !== ref.current) return;
        if (key === "b") {
          e.preventDefault();
          format("**");
        }
        if (key === "z" || key === "y") {
          e.preventDefault();
          if (e.shiftKey || key === "y") redo?.();
          else undo?.();
        }
      }}
    >
      <div className="draft-toolbar flex flex-wrap items-center gap-1.5 border-b bg-card p-2">
        <Input
          className="h-8 min-w-[115px] flex-1 border-transparent bg-transparent text-sm font-medium hover:border-border"
          aria-label="Draft title"
          placeholder="Draft title"
          value={title}
          onChange={(e) => update({ title: e.target.value }, true)}
        />
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={!undo}
            title="Undo"
            aria-label="Undo"
            onClick={undo}
          >
            <Undo2 />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={!redo}
            title="Redo"
            aria-label="Redo"
            onClick={redo}
          >
            <Redo2 />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Find in draft"
            aria-label="Find in draft"
            aria-expanded={find}
            onClick={() => (find ? closeFind() : setFind(true))}
          >
            <Search />
          </Button>
          <Button
            className="draft-focus"
            size="sm"
            variant={focus ? "secondary" : "ghost"}
            aria-pressed={focus}
            onClick={toggleFocus}
            title="Toggle focus mode"
          >
            {focus ? (
              <>
                <Minimize2 />
                <span className="max-sm:sr-only">Exit focus</span>
              </>
            ) : (
              <>
                <Maximize2 />
                <span className="max-sm:sr-only">Focus</span>
              </>
            )}
          </Button>
        </div>
        <Button
          size="sm"
          variant={preview ? "default" : "secondary"}
          onClick={() => {
            if (preview) edit();
            else setPreview(true);
          }}
        >
          {preview ? (
            <>
              <FilePenLine />
              Edit draft
            </>
          ) : (
            <>
              <Eye />
              Preview
            </>
          )}
        </Button>
      </div>
      {find && (
        <div className="flex flex-wrap items-center gap-1 border-b bg-card px-3 py-1.5">
          <Input
            ref={search}
            autoFocus
            className="h-8 min-w-24 flex-1"
            aria-label="Find words"
            placeholder="Find words…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setMatch(-1);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                jump(e.shiftKey ? (current < 0 ? -1 : current - 1) : current + 1);
                requestAnimationFrame(() => search.current?.focus({ preventScroll: true }));
              }
            }}
          />
          <span className="text-xs text-muted-foreground" role="status">
            {current < 0 ? matches.length + " found" : current + 1 + " of " + matches.length}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={!matches.length}
            aria-label="Previous match"
            onClick={() => jump(current < 0 ? -1 : current - 1)}
          >
            <ArrowUp />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={!matches.length}
            aria-label="Next match"
            onClick={() => jump(current + 1)}
          >
            <ArrowDown />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Close search" onClick={closeFind}>
            <X />
          </Button>
          {query && (
            <div className="flex w-full items-center gap-2">
              <Input
                className="h-8 min-w-0 flex-1"
                aria-label="Replace with"
                placeholder="Replace with…"
                value={replacement}
                onChange={(e) => setReplacement(e.target.value)}
              />
              <Button
                size="sm"
                variant="outline"
                disabled={current < 0 || !replacement}
                onClick={replaceMatch}
              >
                Replace one
              </Button>
            </div>
          )}
        </div>
      )}
      {!preview && (
        <div className="flex flex-wrap items-center gap-1 border-b bg-card px-3 py-1">
          {(
            [
              ["Bold", "**", Bold],
              ["Heading", "# ", Heading1],
              ["Subheading", "## ", Heading2],
              ["Number paragraphs", "list", ListOrdered],
            ] as const
          ).map(([label, mark, Icon]) => (
            <Button
              key={mark}
              aria-label={label}
              title={label}
              variant="ghost"
              size="icon-sm"
              onClick={() => format(mark)}
            >
              <Icon />
            </Button>
          ))}
          <span className="ml-auto text-xs text-muted-foreground">Editing · Markdown</span>
        </div>
      )}
      <div ref={scroll} className="min-h-0 flex-1 overflow-auto px-2 py-4 sm:px-5">
        <div className="mx-auto max-w-[840px]">
          {ai && (
            <p className="mb-3 text-center text-xs leading-5 text-warning">
              AI-assisted draft · Check facts, citations and formatting before filing.
            </p>
          )}
          <div className="draft-paper panel min-h-[70dvh] bg-paper focus-within:border-ring">
            {preview ? (
              <article className="legal-copy draft-preview whitespace-pre-wrap" style={{ fontSize: zoom }}>
                <Markdown
                  skipHtml
                  disallowedElements={["img", "a"]}
                  unwrapDisallowed
                  components={{
                    p: ({ node, children }) => (
                      <p
                        title="Double-click to edit this paragraph"
                        onDoubleClick={() => edit(node?.position?.start.offset, node?.position?.end.offset)}
                      >
                        {children}
                      </p>
                    ),
                  }}
                >
                  {text || "Your preview will appear here."}
                </Markdown>
              </article>
            ) : (
              <textarea
                aria-label="Draft content"
                ref={ref}
                className="legal-copy block min-h-[65dvh] w-full resize-none overflow-hidden bg-transparent outline-none placeholder:text-muted-foreground"
                style={{ fontSize: zoom }}
                value={text}
                onChange={(e) => {
                  setMatch(-1);
                  update({ content: e.target.value }, true);
                }}
                placeholder="Start typing here or use Generate to create a first draft. You can edit every line."
              />
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1 border-t bg-card px-3 py-1 text-xs text-muted-foreground">
        <span>{text.match(/\S+/g)?.length ?? 0} words</span>
        <div className="flex items-center gap-1">
          <Button
            size="icon-sm"
            variant="ghost"
            title="Smaller text"
            aria-label="Smaller text"
            disabled={zoom <= 14}
            onClick={() => setZoom(zoom - 2)}
          >
            <Minus />
          </Button>
          <button onClick={() => setZoom(size)} title="Reset zoom">
            {Math.round((zoom / size) * 100)}%
          </button>
          <Button
            size="icon-sm"
            variant="ghost"
            disabled={zoom >= 30}
            title="Larger text"
            aria-label="Larger text"
            onClick={() => setZoom(zoom + 2)}
          >
            <Plus />
          </Button>
        </div>
        <span role="status">{feedback}</span>
      </div>
    </div>
  );
}
