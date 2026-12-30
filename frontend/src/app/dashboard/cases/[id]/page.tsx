"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Upload,
  MessageSquare,
  Sparkles,
  Download,
  Shield,
  GitCompare,
  Send,
  Loader2,
  File,
  X,
  Save,
  Plus,
  History,
  PanelLeft,
  PanelRight,
} from "lucide-react";
import { casesApi, documentsApi, aiApi, exportApi } from "@/lib/api";
import { DOCUMENT_TYPES, DRAFT_TYPES, STAGE_COLORS } from "@/lib/constants";
import type {
  Case,
  Document as DocType,
  DraftVersion,
  ChatMessage,
  RejoinderResponse,
  RejoinderParagraph,
} from "@/types";
import { toast } from "sonner";

import { DraftEditor, useDraft, type Draft } from "@/components/draft-editor";
import { DocumentReader } from "@/components/document-reader";
import { ResearchCopy } from "@/components/research-copy";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export default function CaseWorkspacePage() {
  const params = useParams();
  const caseId = Number(params.id);

  // ── State ─────────────────────────────────────────────────
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [documents, setDocuments] = useState<DocType[]>([]);
  const [loading, setLoading] = useState(true);
  const tool = useSearchParams().get("tool") ?? "";
  const [aiTab, setAiTab] = useState(["objection", "chat"].includes(tool) ? tool : "generate");
  const [mobile, setMobile] = useState(tool ? "ai" : "draft");
  const [left, setLeft] = useState(true),
    [right, setRight] = useState(true);
  const [file, setFile] = useState<DocType>();
  const [versions, setVersions] = useState<DraftVersion[]>([]);
  const [history, setHistory] = useState(false),
    [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [lastSaved, setLastSaved] = useState<DraftVersion>();
  const [attempt, retry] = useState(0);
  const chatEnd = useRef<HTMLDivElement>(null);
  const [sidebarTab, setSidebarTab] = useState("info");

  // Editor state
  const editor = useDraft();
  const {
    draft: { content: editorContent, title: editorTitle, documentType: draftType, ai: isAI },
    update,
  } = editor;
  const [candidate, propose] = useState<Draft>();
  const [focus, setFocus] = useState(false);
  function loadDraft(draft: Draft) {
    update(draft);
    setFile(undefined);
    setMobile("draft");
    setAiTab("generate");
    propose(undefined);
    setObjectionResult(null);
  }
  function review(draft: Draft) {
    if (editorContent.trim()) propose(draft);
    else loadDraft(draft);
  }
  const [draftInstructions, setDraftInstructions] = useState("");
  const [generating, setGenerating] = useState(false);
  const dirty = lastSaved
    ? lastSaved.content !== editorContent ||
      lastSaved.title !== editorTitle ||
      lastSaved.document_type !== draftType
    : !!editorContent;
  function canReplace() {
    return !dirty || window.confirm("Replace the unsaved draft in the editor?");
  }
  useEffect(() => {
    if (!dirty) return;
    function unload(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    function check(e: MouseEvent) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || !(e.target instanceof Element)) return;
      const link = e.target.closest("a");
      if (
        link &&
        link.pathname !== location.pathname &&
        !window.confirm("Leave this case and discard unsaved edits?")
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    document.addEventListener("click", check, true);
    window.addEventListener("beforeunload", unload);
    return () => {
      document.removeEventListener("click", check, true);
      window.removeEventListener("beforeunload", unload);
    };
  }, [dirty]);

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatting, setChatting] = useState(false);

  // Court Objection state
  const [objectionText, setObjectionText] = useState("");
  const [objectionResult, setObjectionResult] = useState<{
    summary: string;
    objections_analysis: Array<{
      objection_point: string;
      original_text: string;
      revised_text: string;
      explanation: string;
    }>;
    raw_response?: string;
  } | null>(null);
  const [processingObjection, setProcessingObjection] = useState(false);

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadDocType, setUploadDocType] = useState("other");

  // Rejoinder State
  const [rejoinderCounterDocId, setRejoinderCounterDocId] = useState("");
  const [rejoinderWritDocId, setRejoinderWritDocId] = useState("none");
  const [rejoinderInstructions, setRejoinderInstructions] = useState("");
  const [processingRejoinder, setProcessingRejoinder] = useState(false);
  const [rejoinderResult, setRejoinderResult] = useState<RejoinderResponse | null>(null);
  const [rejoinderParas, setRejoinderParas] = useState<
    Record<number, { status: "pending" | "accepted" | "rejected"; text: string }>
  >({});

  // ── Data Loading ──────────────────────────────────────────
  useEffect(() => {
    let current = true;
    casesApi
      .get(caseId)
      .then(async (c) => {
        if (!current) return;
        setCaseData(c);
        const docs = await documentsApi.list(caseId);
        if (current) setDocuments(docs.documents);
      })
      .catch(() => {
        if (current) toast.error("Could not load the case or its documents.");
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [caseId, attempt]);
  useEffect(() => {
    if (chatMessages.length) chatEnd.current?.scrollIntoView({ block: "nearest" });
  }, [chatMessages]);
  // ── Handlers ──────────────────────────────────────────────
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await documentsApi.upload(caseId, file, uploadDocType);
      toast.success("Document uploaded. Review the extracted text.");
      const docs = await documentsApi.list(caseId);
      setDocuments(docs.documents);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      e.target.value = "";
      setUploading(false);
    }
  };

  const handleGenerateRejoinder = async () => {
    if (!rejoinderCounterDocId) {
      toast.error("Please select a Counter Affidavit document");
      return;
    }

    if (
      rejoinderResult &&
      !window.confirm("Generate new replies? This replaces your paragraph edits if successful.")
    )
      return;
    setProcessingRejoinder(true);

    try {
      const result = await aiApi.generateRejoinder({
        case_id: caseId,
        counter_affidavit_doc_id: Number(rejoinderCounterDocId),
        writ_petition_doc_id: rejoinderWritDocId === "none" ? undefined : Number(rejoinderWritDocId),
        instructions: rejoinderInstructions,
      });

      setRejoinderResult(result);
      setFile(undefined);
      setMobile("draft");

      // Initialize states for paragraph tracking
      const initialParas: typeof rejoinderParas = {};
      result.rejoinder_paragraphs.forEach((para: RejoinderParagraph, idx: number) => {
        initialParas[idx] = { status: "pending", text: para.reply_para };
      });
      setRejoinderParas(initialParas);

      toast.success("Rejoinder generated successfully");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to generate rejoinder");
    } finally {
      setProcessingRejoinder(false);
    }
  };

  const compileRejoinder = () => {
    if (!rejoinderResult) return;

    const acceptedText = rejoinderResult.rejoinder_paragraphs
      .map((_, i) => rejoinderParas[i])
      .filter((p) => p.status === "accepted")
      .map((p) => p.text)
      .join("\n\n");

    if (!acceptedText) {
      toast.error("No paragraphs accepted yet");
      return;
    }

    review({ content: acceptedText, title: "Rejoinder Affidavit", documentType: "rejoinder", ai: true });
  };
  const handleGenerateDraft = async () => {
    if (generating) return;
    setGenerating(true);
    setMobile("draft");
    setFile(undefined);
    try {
      const result = await aiApi.generateDraft({
        case_id: caseId,
        document_type: draftType,
        instructions: draftInstructions,
      });
      if (!result.content?.trim()) throw new Error();
      review({
        content: result.content,
        title: DRAFT_TYPES.find((d) => d.value === draftType)?.label || "Draft",
        documentType: draftType,
        ai: true,
      });
    } catch {
      toast.error("Draft generation failed. Your draft is unchanged.");
    } finally {
      setGenerating(false);
    }
  };
  const handleChat = async () => {
    if (chatting || !chatInput.trim()) return;
    const newMsg: ChatMessage = { role: "user", content: chatInput };
    setChatMessages((prev) => [...prev, newMsg]);
    setChatInput("");
    setChatting(true);
    try {
      const result = await aiApi.chat({
        case_id: caseId,
        message: chatInput,
        conversation_history: chatMessages,
      });
      setChatMessages((prev) => [...prev, { role: "assistant", content: result.response }]);
    } catch {
      setChatMessages(chatMessages);
      setChatInput(newMsg.content);
      toast.error("Question failed. Please try again.");
    } finally {
      setChatting(false);
    }
  };

  const handleObjection = async () => {
    if (!objectionText.trim() || !editorContent.trim()) {
      toast.error("Please enter the court objection and have a draft in the editor");
      return;
    }
    setProcessingObjection(true);
    try {
      const result = await aiApi.handleCourtObjection({
        case_id: caseId,
        objection_text: objectionText,
        current_petition: editorContent,
      });
      setObjectionResult(result as typeof objectionResult);
      toast.success("Objection analyzed successfully!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Objection analysis failed");
    } finally {
      setProcessingObjection(false);
    }
  };

  const handleExport = async (format: "docx" | "pdf") => {
    setExporting(true);
    try {
      const result = await exportApi.export({
        content: editorContent,
        title: editorTitle,
        format,
        case_number: caseData?.case_number || undefined,
        court: caseData?.court || undefined,
        advocate: caseData?.advocate || undefined,
      });
      await exportApi.downloadFile(
        result.filename,
        `${caseData?.case_title || "Draft"}_${format.toUpperCase()}.${format}`,
      );
      toast.success(`${format.toUpperCase()} exported successfully!`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Export failed");
    } finally {
      setExporting(false);
    }
  };

  const handleSaveDraft = async () => {
    try {
      setSaving(true);
      const version = await documentsApi.saveDraft(caseId, {
        document_type: draftType,
        title: editorTitle,
        content: editorContent,
        ai_generated: String(isAI),
      });
      setLastSaved(version);
      setVersions((old) => [version, ...old]);
      toast.success("Draft saved!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  if (!caseData)
    return (
      <div role="alert" className="page">
        Case unavailable.{" "}
        <Button
          onClick={() => {
            setLoading(true);
            retry(attempt + 1);
          }}
        >
          Retry
        </Button>
      </div>
    );
  return (
    <div className="studio flex workspace-height flex-col" data-focus={focus && mobile === "draft" && !file && !generating && aiTab !== "rejoinder"}>
      <div className="case-bar flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-card p-2 sm:p-3">
        <div className="flex min-w-0 flex-1 items-center gap-2 max-sm:basis-full">
          <Button
            className="studio-desktop"
            size="icon-sm"
            variant="ghost"
            aria-label="Case details"
            title="Toggle case details"
            aria-pressed={left && !focus}
            onClick={() => {
              setLeft(focus || !left);
              setFocus(false);
            }}
          >
            <PanelLeft />
          </Button>
          <h1 className="truncate text-base font-semibold" title={caseData.case_title}>
            {caseData.case_title}
          </h1>
          <Badge variant="secondary" className={"capitalize " + STAGE_COLORS[caseData.current_stage]}>
            {caseData.current_stage.replaceAll("_", " ")}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <Button variant="ghost" size="sm" disabled={generating} onClick={() => setHistory(true)}>
            <History className="max-[380px]:hidden" />
            History
          </Button>
          {(["docx", "pdf"] as const).map((f) => (
            <Button
              key={f}
              variant="outline"
              size="sm"
              onClick={() => handleExport(f)}
              disabled={exporting || generating || !editorContent.trim()}
            >
              <Download className="max-sm:hidden" />
              {f.toUpperCase()}
            </Button>
          ))}
          <Button
            size="sm"
            onClick={handleSaveDraft}
            disabled={!editorContent.trim() || !editorTitle.trim() || saving || generating}
          >
            <Save className="max-[380px]:hidden" />
            {saving ? "Saving…" : "Save"}
          </Button>
          <Button
            className="studio-desktop"
            size="icon-sm"
            variant="ghost"
            aria-pressed={right && !focus}
            aria-label="AI tools"
            title="Toggle AI tools"
            onClick={() => {
              setRight(focus || !right);
              setFocus(false);
            }}
          >
            <PanelRight />
          </Button>
        </div>
      </div>
      <Dialog
        open={!!candidate}
        onOpenChange={(open) => {
          if (!open) propose(undefined);
        }}
      >
        <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-4xl">
          <DialogTitle>Review new draft</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Your current text is unchanged. Review the AI response before replacing it. You can undo the
            replacement.
          </p>
          <div className="grid min-h-0 flex-1 gap-4 overflow-auto md:grid-cols-2">
            {[editor.draft, candidate].map((d, i) => (
              <div key={i} className="min-h-0 overflow-auto rounded-lg border bg-paper p-4">
                <p className="eyebrow mb-3">{i ? "New AI draft" : "Current draft"}</p>
                <h3 className="mb-3 font-medium">{d?.title}</h3>
                <p className="legal-copy whitespace-pre-wrap">{d?.content}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => propose(undefined)}>
              Keep current
            </Button>
            <Button onClick={() => candidate && loadDraft(candidate)}>Use new draft</Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={history} onOpenChange={setHistory}>
        <DialogContent className="max-h-[85dvh] overflow-auto sm:max-w-lg">
          <DialogTitle>Draft history</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Versions saved while this case is open. Restoring a version changes the editor only.
          </p>
          {!versions.length && <p>No versions saved in this session.</p>}
          {versions.map((v) => (
            <div key={v.id} className="flex items-center gap-2 border-t pt-3">
              <p className="min-w-0 flex-1 truncate">
                {v.title} · v{v.version_number}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (canReplace()) {
                    loadDraft({
                      content: v.content,
                      title: v.title,
                      documentType: v.document_type,
                      ai: v.ai_generated === "true",
                    });
                    setLastSaved(v);
                    setFile(undefined);
                    setAiTab("generate");
                    setHistory(false);
                    setMobile("draft");
                  }
                }}
              >
                Restore
              </Button>
            </div>
          ))}
        </DialogContent>
      </Dialog>
      <div className="studio-mobile flex shrink-0 gap-1 border-b bg-card p-1">
        {[
          ["case", "Case files"],
          ["draft", file ? "Reader" : aiTab === "rejoinder" ? "Replies" : "Draft"],
          ["ai", "AI tools"],
        ].map(([key, label]) => (
          <Button
            key={key}
            className="flex-1"
            size="sm"
            variant={mobile === key ? "secondary" : "ghost"}
            aria-pressed={mobile === key}
            onClick={() => setMobile(key)}
          >
            {label}
          </Button>
        ))}
      </div>
      <div className="studio-body">
        <div
          className="studio-panel border-r"
          data-selected={mobile === "case"}
          data-open={left && !focus}
        >
          <Tabs
            value={sidebarTab}
            onValueChange={(v) => setSidebarTab(v || "")}
            className="min-h-0 flex-1 flex flex-col"
          >
            <TabsList className="w-full justify-start rounded-none border-b border-border/50 bg-transparent h-10 px-2">
              <TabsTrigger value="info" className="text-xs data-[state=active]:text-brand">
                Info
              </TabsTrigger>
              <TabsTrigger value="docs" className="text-xs data-[state=active]:text-brand">
                Documents
              </TabsTrigger>
              <TabsTrigger value="timeline" className="text-xs data-[state=active]:text-brand">
                Timeline
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1">
              {/* Case Info Tab */}
              <TabsContent value="info" className="p-3 space-y-3 mt-0">
                <div className="space-y-2">
                  {[
                    { label: "Client", value: caseData.client_name },
                    { label: "Matter", value: caseData.matter_type.replace(/_/g, " ") },
                    { label: "Petitioner", value: caseData.petitioner },
                    { label: "Respondent", value: caseData.respondent },
                    { label: "Opposite party", value: caseData.opposite_party },
                    { label: "Bench", value: caseData.bench },
                    { label: "Judge", value: caseData.judge },
                    { label: "Senior advocate", value: caseData.senior_advocate },
                    { label: "Priority", value: caseData.priority },
                    { label: "Notes", value: caseData.notes },
                    { label: "Department", value: caseData.department },
                    { label: "Designation", value: caseData.designation },
                    { label: "Court", value: caseData.court },
                    { label: "Advocate", value: caseData.advocate },
                    { label: "Case No.", value: caseData.case_number },
                  ]
                    .filter((item) => item.value)
                    .map((item, i) => (
                      <div key={i} className="space-y-1 border-b py-2 text-sm">
                        <span className="text-muted-foreground">{item.label}</span>
                        <span className="block font-medium whitespace-pre-wrap [overflow-wrap:anywhere]">
                          {item.value}
                        </span>
                      </div>
                    ))}
                </div>
              </TabsContent>

              {/* Documents Tab */}
              <TabsContent value="docs" className="p-3 space-y-3 mt-0">
                {/* Upload */}
                <div className="space-y-2">
                  <Select value={uploadDocType} onValueChange={(v) => setUploadDocType(v || "")}>
                    <SelectTrigger aria-label="Upload document type" className="h-8 text-xs">
                      <SelectValue>
                        {DOCUMENT_TYPES.find((t) => t.value === uploadDocType)?.label}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value} className="text-xs">
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <label className="focus-within:ring-2 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border/60 text-xs text-muted-foreground hover:text-foreground hover:border-primary/50 cursor-pointer transition-colors">
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {uploading ? "Uploading..." : "Upload Document"}
                    <input
                      type="file"
                      className="sr-only"
                      accept=".pdf,.docx,.doc,.png,.jpg,.jpeg,.tiff"
                      onChange={handleUpload}
                      disabled={uploading}
                    />
                  </label>
                </div>

                <Separator />

                {/* Document List */}
                {documents.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    No documents uploaded yet
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {documents.map((doc) => (
                      <button
                        onClick={() => {
                          setFile(doc);
                          setMobile("draft");
                        }}
                        key={doc.id}
                        className="w-full text-left flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50 cursor-pointer text-xs transition-colors"
                      >
                        <File className="h-3.5 w-3.5 text-brand shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="truncate font-medium">{doc.original_filename}</p>
                          <p className="text-muted-foreground">
                            {doc.document_type.replace(/_/g, " ")} • {doc.ocr_status}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Timeline Tab */}
              <TabsContent value="timeline" className="p-3 mt-0">
                {caseData.timeline_json && caseData.timeline_json.length > 0 ? (
                  <div className="space-y-3">
                    {caseData.timeline_json.map((event, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="h-2 w-2 rounded-full bg-primary mt-1.5" />
                          {i < caseData.timeline_json!.length - 1 && (
                            <div className="w-px flex-1 bg-border/50" />
                          )}
                        </div>
                        <div className="pb-3">
                          <p className="text-xs font-medium">{event.event}</p>
                          <p className="text-xs text-muted-foreground">{event.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    No timeline events recorded.
                  </p>
                )}
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </div>

        <div className="min-w-0 flex-1 overflow-auto" data-selected={mobile === "draft"}>
          {file ? (
            <DocumentReader
              key={file.id}
              file={file}
              close={() => setFile(undefined)}
              ask={() => {
                setRight(true);
                setFocus(false);
                setMobile("ai");
                setAiTab("chat");
                setChatInput("Regarding " + file.original_filename + ", ");
              }}
            />
          ) : aiTab === "rejoinder" ? (
            <div className="h-full p-3">
              <div className="h-full flex flex-col space-y-4">
                <div className="flex flex-wrap gap-2 justify-between items-center bg-info/10 border border-info/20 rounded-xl p-4 shrink-0">
                  <div>
                    <h3 className="font-semibold text-info flex items-center gap-2">
                      <GitCompare className="h-4 w-4" />
                      Rejoinder Affidavit Generator
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Select a Counter Affidavit in AI tools and generate paragraph-by-paragraph replies.
                    </p>
                  </div>
                  {rejoinderResult && (
                    <Button
                      onClick={compileRejoinder}
                      disabled={
                        saving || !Object.values(rejoinderParas).some((p) => p.status === "accepted")
                      }
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Compile accepted (
                      {Object.values(rejoinderParas).filter((p) => p.status === "accepted").length})
                    </Button>
                  )}
                </div>

                {rejoinderResult ? (
                  <div className="flex-1 overflow-hidden flex flex-col">
                    <div className="grid grid-rows-2 md:grid-rows-1 md:grid-cols-2 gap-4 h-full">
                      {/* Left: Counter Affidavit */}
                      <div className="border border-border/50 rounded-md flex flex-col bg-card/20 overflow-hidden">
                        <div className="bg-muted p-2 text-xs font-semibold text-center border-b border-border/50">
                          Original Counter Affidavit
                        </div>
                        <ScrollArea className="flex-1 p-4">
                          {rejoinderResult.rejoinder_paragraphs.map((para, i) => (
                            <div
                              key={i}
                              className="mb-6 pb-6 border-b border-border/30 last:border-0 opacity-70 hover:opacity-100 transition-opacity"
                            >
                              <p className="text-xs font-mono text-muted-foreground mb-1">
                                Paragraph {i + 1}
                              </p>
                              <p className="text-sm">{para.original_para}</p>
                            </div>
                          ))}
                        </ScrollArea>
                      </div>

                      {/* Right: AI Rejoinder */}
                      <div className="border border-border/50 rounded-md flex flex-col bg-card/20 overflow-hidden">
                        <div className="bg-info/10 text-info p-2 text-xs font-semibold text-center border-b border-info/20">
                          AI Generated Reply
                        </div>
                        <ScrollArea className="flex-1 p-4">
                          {rejoinderResult.rejoinder_paragraphs.map((para, i) => {
                            const state = rejoinderParas[i];
                            return (
                              <div
                                key={i}
                                className={`mb-6 pb-6 border-b border-border/30 last:border-0 transition-all ${state.status === "rejected" ? "opacity-30" : ""}`}
                              >
                                <div className="flex justify-between items-center mb-2">
                                  <p className="text-xs font-mono text-info">
                                    Reply {i + 1} · {state.status}
                                  </p>
                                  <div className="flex gap-1">
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      title="Accept paragraph"
                                      aria-label="Accept paragraph"
                                      className="h-7 w-7 text-success hover:bg-success/20 hover:text-success"
                                      onClick={() =>
                                        setRejoinderParas((p) => ({
                                          ...p,
                                          [i]: { ...state, status: "accepted" },
                                        }))
                                      }
                                    >
                                      <Plus className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      title="Reject paragraph"
                                      aria-label="Reject paragraph"
                                      className="h-7 w-7 text-destructive hover:bg-destructive/20 hover:text-destructive"
                                      onClick={() =>
                                        setRejoinderParas((p) => ({
                                          ...p,
                                          [i]: { ...state, status: "rejected" },
                                        }))
                                      }
                                    >
                                      <X className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>
                                <Textarea
                                  className={`min-h-[100px] text-sm resize-y ${state.status === "accepted" ? "border-success/50 bg-success/5" : "bg-background"}`}
                                  aria-label={"Reply paragraph " + (i + 1)}
                                  value={state.text}
                                  onChange={(e) =>
                                    setRejoinderParas((p) => ({
                                      ...p,
                                      [i]: { ...state, text: e.target.value },
                                    }))
                                  }
                                />
                              </div>
                            );
                          })}
                        </ScrollArea>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-center">
                    <div className="max-w-md">
                      <GitCompare className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Generate a Rejoinder</h3>
                      <p className="text-sm text-muted-foreground">
                        The AI will read the Counter Affidavit paragraph by paragraph and suggest highly
                        targeted replies based on the Writ Petition and Court Template.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : generating ? (
            <div role="status" className="grid h-full place-content-center gap-4 text-center">
              <Loader2 className="mx-auto animate-spin text-primary" />
              Preparing your draft…
            </div>
          ) : (
            <DraftEditor
              editor={editor}
              save={handleSaveDraft}
              canSave={!!editorContent.trim() && !!editorTitle.trim() && !saving && !generating}
              focus={focus}
              toggleFocus={() => { setMobile("draft"); setFocus(!focus); }}
              feedback={
                saving
                  ? "Saving…"
                  : dirty
                    ? "Unsaved changes"
                    : lastSaved
                      ? "Saved · v" + lastSaved.version_number
                      : "Manual save"
              }
            />
          )}
        </div>
        <div
          className="studio-panel border-l"
          data-selected={mobile === "ai"}
          data-open={right && !focus}
        >
          <Tabs
            value={aiTab}
            onValueChange={(v) => {
              setAiTab(v || "generate");
              if (v === "rejoinder") setFile(undefined);
            }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <TabsList className="w-full justify-start rounded-none border-b border-border/50 bg-transparent h-10 px-2">
              <TabsTrigger value="generate" className="text-xs data-[state=active]:text-brand">
                <Sparkles className="mr-1 h-3 w-3" />
                Generate
              </TabsTrigger>
              <TabsTrigger
                disabled={generating}
                value="rejoinder"
                className="text-xs data-[state=active]:text-brand"
              >
                <GitCompare className="mr-1 h-3 w-3" />
                Rejoinder
              </TabsTrigger>
              <TabsTrigger value="objection" className="text-xs data-[state=active]:text-brand">
                <Shield className="mr-1 h-3 w-3" />
                Objection
              </TabsTrigger>
              <TabsTrigger value="chat" className="text-xs data-[state=active]:text-brand">
                <MessageSquare className="mr-1 h-3 w-3" />
                Chat
              </TabsTrigger>
            </TabsList>

            {/* Rejoinder Tab */}
            <TabsContent value="rejoinder" className="flex-1 flex flex-col mt-0">
              <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Counter Affidavit (Required)</Label>
                    <Select
                      value={rejoinderCounterDocId}
                      onValueChange={(v) => setRejoinderCounterDocId(v || "")}
                    >
                      <SelectTrigger aria-label="Counter affidavit" className="h-9">
                        <SelectValue>
                          {documents.find((d) => String(d.id) === rejoinderCounterDocId)
                            ?.original_filename || "Select counter affidavit"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {documents
                          .filter((d) => d.document_type === "counter_affidavit")
                          .map((d) => (
                            <SelectItem key={d.id} value={d.id.toString()}>
                              {d.original_filename}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Writ Petition (Optional)</Label>
                    <Select
                      value={rejoinderWritDocId}
                      onValueChange={(v) => setRejoinderWritDocId(v || "none")}
                    >
                      <SelectTrigger aria-label="Writ petition" className="h-9">
                        <SelectValue>
                          {documents.find((d) => String(d.id) === rejoinderWritDocId)
                            ?.original_filename || "None"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {documents
                          .filter((d) => d.document_type === "writ_petition")
                          .map((d) => (
                            <SelectItem key={d.id} value={d.id.toString()}>
                              {d.original_filename}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs flex items-center justify-between">
                      Instructions{" "}
                      <span className="text-[10px] text-muted-foreground font-normal">Optional</span>
                    </Label>
                    <Textarea
                      aria-label="Rejoinder instructions"
                      value={rejoinderInstructions}
                      onChange={(e) => setRejoinderInstructions(e.target.value)}
                      placeholder="e.g. Deny the allegations of delay heavily..."
                      className="min-h-[110px] h-auto resize-y text-sm bg-background/50"
                    />
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleGenerateRejoinder}
                    disabled={processingRejoinder || !rejoinderCounterDocId}
                  >
                    {processingRejoinder ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <GitCompare className="mr-2 h-4 w-4" />
                        Generate Rejoinder
                      </>
                    )}
                  </Button>
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Generate Tab */}
            <TabsContent value="generate" className="flex-1 flex flex-col mt-0">
              <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Document Type</Label>
                    <Select
                      disabled={generating || saving}
                      value={draftType}
                      onValueChange={(v) => v && update({ documentType: v })}
                    >
                      <SelectTrigger aria-label="Draft type" className="h-9">
                        <SelectValue>
                          {DRAFT_TYPES.find((t) => t.value === draftType)?.label}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {DRAFT_TYPES.map((d) => (
                          <SelectItem key={d.value} value={d.value}>
                            {d.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Instructions for AI</Label>
                    <Textarea
                      placeholder="Describe the relief sought, facts to emphasise or points to address…"
                      disabled={generating}
                      aria-label="Draft instructions"
                      value={draftInstructions}
                      onChange={(e) => setDraftInstructions(e.target.value)}
                      rows={4}
                      className="text-sm"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ["Chronology", "Present material events in chronological order."],
                        ["Relief sought", "Set out each requested relief separately."],
                        ["Flag gaps", "Mark missing facts and sources for my review."],
                      ] as const
                    ).map(([name, instruction]) => (
                      <button
                        key={name}
                        className="rounded-md border px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
                        title={instruction}
                        disabled={generating || draftInstructions.includes(instruction)}
                        onClick={() =>
                          setDraftInstructions(
                            [draftInstructions, instruction].filter(Boolean).join("\n"),
                          )
                        }
                      >
                        + {name}
                      </button>
                    ))}
                  </div>
                  <Button
                    className="w-full"
                    onClick={handleGenerateDraft}
                    disabled={generating || saving}
                  >
                    {generating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        {editorContent.trim() ? "Generate alternative" : "Generate draft"}
                      </>
                    )}
                  </Button>

                  {documents.length === 0 && (
                    <div className="rounded-lg bg-primary/10 border border-primary/20 p-3">
                      <p className="text-xs text-accent-foreground leading-5">
                        No documents attached. The draft will rely on case details and your instructions.
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-3"
                        onClick={() => {
                          setLeft(true);
                          setSidebarTab("docs");
                          setMobile("case");
                        }}
                      >
                        <Upload />
                        Add documents
                      </Button>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Court Objection Tab */}
            <TabsContent
              value="objection"
              className="flex-1 flex flex-col mt-0 overflow-hidden data-[state=active]:flex"
            >
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="p-4 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Court Objection Text</Label>
                    <Textarea
                      placeholder="Paste the court objection here..."
                      aria-label="Objection"
                      value={objectionText}
                      onChange={(e) => setObjectionText(e.target.value)}
                      rows={6}
                      className="text-sm"
                    />
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleObjection}
                    disabled={
                      processingObjection || generating || !editorContent.trim() || !objectionText.trim()
                    }
                  >
                    {processingObjection ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Shield className="mr-2 h-4 w-4" />
                        Analyze Objection
                      </>
                    )}
                  </Button>

                  {/* Results */}
                  {objectionResult && (
                    <div className="space-y-3">
                      <Separator />
                      <p className="text-xs font-semibold text-brand">Analysis Result</p>
                      <p className="text-xs text-muted-foreground">{objectionResult.summary}</p>

                      {objectionResult.raw_response && (
                        <div className="mt-4 p-3 bg-muted/30 border border-border/50 rounded-md">
                          <p className="text-xs font-mono whitespace-pre-wrap text-muted-foreground">
                            {objectionResult.raw_response}
                          </p>
                        </div>
                      )}

                      {objectionResult.objections_analysis?.map((obj, i) => (
                        <Card key={i} className="border-border/50">
                          <CardContent className="p-3 space-y-2">
                            <p className="text-xs font-semibold">{obj.objection_point}</p>
                            <p className="text-xs text-muted-foreground">{obj.explanation}</p>

                            <div className="space-y-1">
                              <p className="text-xs text-destructive font-medium">Before:</p>
                              <div className="text-xs bg-destructive/10 rounded p-2 border border-destructive/20">
                                {obj.original_text}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <p className="text-xs text-success font-medium">After:</p>
                              <div className="text-xs bg-success/10 rounded p-2 border border-success/20">
                                {obj.revised_text}
                              </div>
                            </div>

                            <Button
                              size="sm"
                              variant="outline"
                              disabled={generating || saving || !obj.revised_text}
                              className="w-full text-xs h-7"
                              onClick={() => {
                                const original = obj.original_text;
                                if (
                                  !original ||
                                  editorContent.indexOf(original) < 0 ||
                                  editorContent.indexOf(original) !== editorContent.lastIndexOf(original)
                                ) {
                                  toast.error(
                                    "No unique match in this draft. Review the wording and edit manually.",
                                  );
                                  return;
                                }
                                update({
                                  content: editorContent.replace(original, () => obj.revised_text),
                                  ai: true,
                                });
                                setMobile("draft");
                                setFile(undefined);
                                toast.success("Revision applied. Use Undo to reverse it.");
                              }}
                            >
                              Accept Revision
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Chat Tab */}
            <TabsContent
              value="chat"
              className="flex-1 flex flex-col mt-0 overflow-hidden data-[state=active]:flex"
            >
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="p-4 space-y-3">
                  {chatMessages.length === 0 && (
                    <div className="text-center py-8">
                      <MessageSquare className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-xs text-muted-foreground mb-4">
                        Case research · Ask about the facts, arguments and documents in this case. Verify
                        all AI responses and citations.
                      </p>
                      <div className="space-y-2">
                        {[
                          "Summarize this case",
                          "What are the strongest grounds?",
                          "Which Article 311 provisions apply?",
                          "Find all Government Orders",
                        ].map((q, i) => (
                          <Button
                            key={i}
                            variant="outline"
                            size="sm"
                            className="w-full h-auto py-2 whitespace-normal text-left justify-start"
                            onClick={() => {
                              setChatInput(q);
                            }}
                          >
                            {q}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[90%] rounded-lg p-3 text-xs ${
                          msg.role === "user" ? "bg-primary/20 text-primary" : "bg-muted/50"
                        }`}
                      >
                        {msg.role === "assistant" ? (
                          <>
                            <p className="eyebrow mb-2">AI · unverified</p>
                            <ResearchCopy>{msg.content}</ResearchCopy>
                          </>
                        ) : (
                          <p className="break-words text-sm">{msg.content}</p>
                        )}
                      </div>
                    </div>
                  ))}

                  <div ref={chatEnd} />
                  {chatting && (
                    <div className="flex justify-start">
                      <div className="bg-muted/50 rounded-lg p-3">
                        <Loader2 className="h-4 w-4 animate-spin text-brand" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat Input */}
              <div className="p-3 border-t border-border/50">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleChat();
                  }}
                  className="flex gap-2"
                >
                  <Input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    aria-label="Case research question"
                    placeholder="Ask about this case…"
                    className="flex-1 h-8 text-xs"
                    disabled={chatting}
                  />
                  <Button
                    aria-label="Send question"
                    type="submit"
                    size="icon"
                    className="h-8 w-8  shrink-0"
                    disabled={chatting || !chatInput.trim()}
                  >
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
