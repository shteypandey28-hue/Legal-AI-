"use client";
import { useState, useRef, useEffect } from "react";
import { ZoomIn, ZoomOut, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import type { Document } from "@/types";
import { useReadingSize } from "./reading-preference";
export function DocumentReader({
  file,
  close,
  ask,
}: {
  file: Document;
  close: () => void;
  ask: () => void;
}) {
  const { size } = useReadingSize();
  const [zoom, setZoom] = useState(size),
    [search, setSearch] = useState(""),
    [index, setIndex] = useState(0);
  const content = useRef<HTMLDivElement>(null);
  const text = file.extracted_text ?? "";
  const parts = search.trim()
    ? text.split(new RegExp("(" + search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"))
    : [text];
  const matches = (parts.length - 1) / 2;
  function jump(i: number) {
    setIndex((i + matches) % matches);
  }
  useEffect(() => {
    content.current?.querySelector("[data-current=true]")?.scrollIntoView({ block: "center" });
  }, [search, index]);
  return (
    <div className="flex h-full flex-col">
      <div className="space-y-2 border-b bg-card p-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="truncate text-sm font-medium">{file.original_filename}</h2>
          <Button size="sm" variant="outline" onClick={close}>
            <X />
            Back to draft
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <Input
            className="h-8 min-w-28 flex-1"
            aria-label="Find in extracted text"
            placeholder="Find in text"
            value={search}
            onKeyDown={(e) => {
              if (e.key === "Enter" && matches) jump(index + 1);
            }}
            onChange={(e) => {
              setSearch(e.target.value);
              setIndex(0);
            }}
          />
          <span className="text-xs text-muted-foreground">
            {matches ? index + 1 : 0}/{matches}
          </span>
          {(
            [
              ["Previous result", ChevronUp, () => jump(index - 1), !matches],
              ["Next result", ChevronDown, () => jump(index + 1), !matches],
              ["Smaller text", ZoomOut, () => setZoom(zoom - 2), zoom <= 14],
              ["Larger text", ZoomIn, () => setZoom(zoom + 2), zoom >= 30],
            ] as const
          ).map(([label, Icon, action, disabled]) => (
            <Button
              key={label}
              variant="ghost"
              size="icon-sm"
              title={label}
              aria-label={label}
              onClick={action}
              disabled={disabled}
            >
              <Icon />
            </Button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6" ref={content}>
        <p className="mb-3 text-xs text-muted-foreground">
          {[
            file.document_type.replaceAll("_", " "),
            file.page_count && file.page_count + " pages",
            file.file_size && Math.ceil(file.file_size / 1024) + " KB",
            "OCR · " + file.ocr_status,
          ]
            .filter(Boolean)
            .join("  /  ")}
        </p>
        <p className="mb-4 text-sm text-warning">
          {text
            ? "Extracted text may be incomplete. Check it against the original document."
            : "No text was extracted. Check the file and upload a readable copy."}
        </p>
        {text && (
          <>
            <Button variant="outline" size="sm" className="mb-4" onClick={ask}>
              Ask about this document
            </Button>
            <article
              className="legal-copy panel bg-paper p-6 whitespace-pre-wrap"
              style={{ fontSize: zoom }}
            >
              {parts.map((v, i) =>
                i % 2 ? (
                  <mark
                    key={i}
                    data-current={i === index * 2 + 1}
                    className="bg-warning/25 text-foreground data-[current=true]:bg-primary data-[current=true]:text-primary-foreground"
                  >
                    {v}
                  </mark>
                ) : (
                  v
                ),
              )}
            </article>
          </>
        )}
      </div>
    </div>
  );
}
