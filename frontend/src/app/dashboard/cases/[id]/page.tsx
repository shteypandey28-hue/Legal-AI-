"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  FileText, Upload, Clock, MessageSquare, Sparkles, Download,
  Shield, GitCompare, Send, Loader2, ChevronRight, File, X,
  Bold, Italic, Underline as UnderlineIcon, AlignLeft, AlignCenter,
  AlignRight, List, ListOrdered, Heading1, Heading2, Undo, Redo,
  Save, Plus, Eye
} from "lucide-react";
import { casesApi, documentsApi, aiApi, exportApi } from "@/lib/api";
import { DOCUMENT_TYPES, DRAFT_TYPES, STAGE_COLORS } from "@/lib/constants";
import type { Case, Document as DocType, DraftVersion, ChatMessage, RejoinderResponse, RejoinderParagraph } from "@/types";
import { toast } from "sonner";

export default function CaseWorkspacePage() {
  const params = useParams();
  const caseId = Number(params.id);

  // ── State ─────────────────────────────────────────────────
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [documents, setDocuments] = useState<DocType[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiTab, setAiTab] = useState("generate");
  const [sidebarTab, setSidebarTab] = useState("info");

  // Editor state
  const [editorContent, setEditorContent] = useState("");
  const [editorTitle, setEditorTitle] = useState("Untitled Draft");

  // AI Generate state
  const [draftType, setDraftType] = useState("writ_petition");
  const [draftInstructions, setDraftInstructions] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generateProgress, setGenerateProgress] = useState(0);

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
  const [rejoinderParas, setRejoinderParas] = useState<Record<number, {status: "pending" | "accepted" | "rejected", text: string}>>({});

  // ── Data Loading ──────────────────────────────────────────
  const loadData = useCallback(async () => {
    try {
      const [c, docs] = await Promise.all([
        casesApi.get(caseId),
        documentsApi.list(caseId),
      ]);
      setCaseData(c);
      setDocuments(docs.documents);
    } catch (err) {
      console.error("Failed to load case:", err);
      toast.error("Failed to load case data");
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Handlers ──────────────────────────────────────────────
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await documentsApi.upload(caseId, file, uploadDocType);
      toast.success(`${file.name} uploaded successfully`);
      const docs = await documentsApi.list(caseId);
      setDocuments(docs.documents);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };


  const handleGenerateRejoinder = async () => {
    if (!rejoinderCounterDocId) {
      toast.error("Please select a Counter Affidavit document");
      return;
    }
    
    setProcessingRejoinder(true);
    setRejoinderResult(null);
    setRejoinderParas({});
    
    try {
      const result = await aiApi.generateRejoinder({
        case_id: caseId,
        counter_affidavit_doc_id: Number(rejoinderCounterDocId),
        writ_petition_doc_id: rejoinderWritDocId === "none" ? undefined : Number(rejoinderWritDocId),
        instructions: rejoinderInstructions,
      });
      
      setRejoinderResult(result);
      
      // Initialize states for paragraph tracking
      const initialParas: Record<number, any> = {};
      result.rejoinder_paragraphs.forEach((para: RejoinderParagraph, idx: number) => {
        initialParas[idx] = { status: "pending", text: para.reply_para };
      });
      setRejoinderParas(initialParas);
      
      toast.success("Rejoinder generated successfully");
    } catch (e: any) {
      toast.error(e.message || "Failed to generate rejoinder");
    } finally {
      setProcessingRejoinder(false);
    }
  };

  const compileRejoinder = () => {
    if (!rejoinderResult) return;
    
    const acceptedText = rejoinderResult.rejoinder_paragraphs
      .map((_, i) => rejoinderParas[i])
      .filter(p => p.status === "accepted")
      .map(p => p.text)
      .join("\n\n");
      
    if (!acceptedText) {
      toast.error("No paragraphs accepted yet");
      return;
    }
    
    setEditorContent(acceptedText);
    setEditorTitle("AI Generated Rejoinder Affidavit");
    setAiTab("generate"); // switch away from rejoinder to show the editor
    toast.success("Rejoinder compiled to editor");
  };

  const handleGenerateDraft = async () => {
    setGenerating(true);
    setGenerateProgress(0);

    const progressInterval = setInterval(() => {
      setGenerateProgress((prev) => {
        if (prev >= 95) return prev;
        return prev + Math.floor(Math.random() * 8) + 1;
      });
    }, 600);

    try {
      const result = await aiApi.generateDraft({
        case_id: caseId,
        document_type: draftType,
        instructions: draftInstructions,
      });
      clearInterval(progressInterval);
      setGenerateProgress(100);

      setTimeout(() => {
        setEditorContent(result.content);
        setEditorTitle(
          DRAFT_TYPES.find((d) => d.value === draftType)?.label || "Draft"
        );
        toast.success("Draft generated successfully!");
        setGenerating(false);
      }, 500);
    } catch (err: unknown) {
      clearInterval(progressInterval);
      setGenerating(false);
      toast.error(err instanceof Error ? err.message : "Generation failed");
    }
  };

  const handleChat = async () => {
    if (!chatInput.trim()) return;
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
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: result.response },
      ]);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Chat failed");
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
    try {
      const result = await exportApi.export({
        content: editorContent,
        title: editorTitle,
        format,
        case_number: caseData?.case_number || undefined,
        court: caseData?.court || undefined,
        advocate: caseData?.advocate || undefined,
      });
      await exportApi.downloadFile(result.filename, `${caseData?.case_title || 'Draft'}_${format.toUpperCase()}.${format}`);
      toast.success(`${format.toUpperCase()} exported successfully!`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Export failed");
    }
  };

  const handleSaveDraft = async () => {
    try {
      await documentsApi.saveDraft(caseId, {
        document_type: draftType,
        title: editorTitle,
        content: editorContent,
        ai_generated: "true",
      });
      toast.success("Draft saved!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (!caseData) return null;

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* ── Top Bar ────────────────────────────────────────── */}
      <div className="h-14 border-b border-border/50 px-4 flex items-center justify-between shrink-0 bg-card/30">
        <div className="flex items-center gap-3">
          <h2 className="font-semibold text-sm truncate max-w-[300px]">
            {caseData.case_title}
          </h2>
          <Badge variant="secondary" className={STAGE_COLORS[caseData.current_stage] || ""}>
            {caseData.current_stage.replace(/_/g, " ")}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSaveDraft} disabled={!editorContent}>
            <Save className="mr-1.5 h-3.5 w-3.5" />
            Save
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport("docx")} disabled={!editorContent}>
            <Download className="mr-1.5 h-3.5 w-3.5" />
            DOCX
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport("pdf")} disabled={!editorContent}>
            <Download className="mr-1.5 h-3.5 w-3.5" />
            PDF
          </Button>
        </div>
      </div>

      {/* ── 3-Panel Layout ─────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT SIDEBAR */}
        <div className="w-72 border-r border-border/50 flex flex-col shrink-0 bg-card/20">
          <Tabs value={sidebarTab} onValueChange={(v) => setSidebarTab(v || "")} className="flex-1 flex flex-col">
            <TabsList className="w-full justify-start rounded-none border-b border-border/50 bg-transparent h-10 px-2">
              <TabsTrigger value="info" className="text-xs data-[state=active]:text-amber-500">Info</TabsTrigger>
              <TabsTrigger value="docs" className="text-xs data-[state=active]:text-amber-500">Documents</TabsTrigger>
              <TabsTrigger value="timeline" className="text-xs data-[state=active]:text-amber-500">Timeline</TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1">
              {/* Case Info Tab */}
              <TabsContent value="info" className="p-3 space-y-3 mt-0">
                <div className="space-y-2">
                  {[
                    { label: "Client", value: caseData.client_name },
                    { label: "Matter", value: caseData.matter_type.replace(/_/g, " ") },
                    { label: "Department", value: caseData.department },
                    { label: "Designation", value: caseData.designation },
                    { label: "Court", value: caseData.court },
                    { label: "Advocate", value: caseData.advocate },
                    { label: "Case No.", value: caseData.case_number },
                  ]
                    .filter((item) => item.value)
                    .map((item, i) => (
                      <div key={i} className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{item.label}</span>
                        <span className="font-medium text-right max-w-[140px] truncate">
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
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Document type" />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value} className="text-xs">
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border/60 text-xs text-muted-foreground hover:text-foreground hover:border-amber-500/50 cursor-pointer transition-colors">
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {uploading ? "Uploading..." : "Upload Document"}
                    <input
                      type="file"
                      className="hidden"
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
                      <div
                        key={doc.id}
                        className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50 cursor-pointer text-xs transition-colors"
                      >
                        <File className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="truncate font-medium">{doc.original_filename}</p>
                          <p className="text-muted-foreground">
                            {doc.document_type.replace(/_/g, " ")} • {doc.ocr_status}
                          </p>
                        </div>
                      </div>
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
                          <div className="h-2 w-2 rounded-full bg-amber-500 mt-1.5" />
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
                    Timeline will be generated after AI analysis
                  </p>
                )}
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </div>

        {/* CENTER — EDITOR */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="h-10 border-b border-border/50 px-3 flex items-center gap-1 shrink-0 bg-card/20">
            <Input
              value={editorTitle}
              onChange={(e) => setEditorTitle(e.target.value)}
              className="h-7 text-sm font-semibold bg-transparent border-0 focus-visible:ring-0 max-w-[300px]"
            />
            <Separator orientation="vertical" className="h-5 mx-2" />
            {[Bold, Italic, UnderlineIcon].map((Icon, i) => (
              <Button key={i} variant="ghost" size="icon" className="h-7 w-7">
                <Icon className="h-3.5 w-3.5" />
              </Button>
            ))}
            <Separator orientation="vertical" className="h-5 mx-1" />
            {[AlignLeft, AlignCenter, AlignRight].map((Icon, i) => (
              <Button key={i} variant="ghost" size="icon" className="h-7 w-7">
                <Icon className="h-3.5 w-3.5" />
              </Button>
            ))}
            <Separator orientation="vertical" className="h-5 mx-1" />
            {[Heading1, Heading2, List, ListOrdered].map((Icon, i) => (
              <Button key={i} variant="ghost" size="icon" className="h-7 w-7">
                <Icon className="h-3.5 w-3.5" />
              </Button>
            ))}
          </div>

          {/* MIDDLE — MAIN EDITOR OR REJOINDER UI */}
          <div className="flex-1 overflow-y-auto p-8 pt-12 custom-scrollbar bg-background">
            <div className="max-w-4xl mx-auto h-full">
              {aiTab === "rejoinder" ? (
                <div className="h-full flex flex-col space-y-4">
                  <div className="flex justify-between items-center bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 shrink-0">
                    <div>
                      <h3 className="font-semibold text-blue-500 flex items-center gap-2">
                        <GitCompare className="h-4 w-4" />
                        Rejoinder Affidavit Generator
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Select a Counter Affidavit in the right panel and generate paragraph-by-paragraph replies.
                      </p>
                    </div>
                    {rejoinderResult && (
                      <Button onClick={compileRejoinder} className="bg-blue-600 hover:bg-blue-700 text-white">
                        <Save className="h-4 w-4 mr-2" />
                        Compile to Editor
                      </Button>
                    )}
                  </div>
                  
                  {rejoinderResult ? (
                    <div className="flex-1 overflow-hidden flex flex-col">
                      <div className="grid grid-cols-2 gap-4 h-full">
                        {/* Left: Counter Affidavit */}
                        <div className="border border-border/50 rounded-md flex flex-col bg-card/20 overflow-hidden">
                          <div className="bg-muted p-2 text-xs font-semibold text-center border-b border-border/50">
                            Original Counter Affidavit
                          </div>
                          <ScrollArea className="flex-1 p-4">
                            {rejoinderResult.rejoinder_paragraphs.map((para, i) => (
                              <div key={i} className="mb-6 pb-6 border-b border-border/30 last:border-0 opacity-70 hover:opacity-100 transition-opacity">
                                <p className="text-xs font-mono text-muted-foreground mb-1">Paragraph {i+1}</p>
                                <p className="text-sm">{para.original_para}</p>
                              </div>
                            ))}
                          </ScrollArea>
                        </div>
                        
                        {/* Right: AI Rejoinder */}
                        <div className="border border-border/50 rounded-md flex flex-col bg-card/20 overflow-hidden">
                          <div className="bg-blue-500/10 text-blue-400 p-2 text-xs font-semibold text-center border-b border-blue-500/20">
                            AI Generated Reply
                          </div>
                          <ScrollArea className="flex-1 p-4">
                            {rejoinderResult.rejoinder_paragraphs.map((para, i) => {
                              const state = rejoinderParas[i];
                              return (
                                <div key={i} className={`mb-6 pb-6 border-b border-border/30 last:border-0 transition-all ${state.status === "rejected" ? "opacity-30" : ""}`}>
                                  <div className="flex justify-between items-center mb-2">
                                    <p className="text-xs font-mono text-blue-400">Reply to Para {i+1}</p>
                                    <div className="flex gap-1">
                                      <Button size="icon" variant="ghost" className="h-6 w-6 text-green-500 hover:bg-green-500/20 hover:text-green-400" onClick={() => setRejoinderParas(p => ({...p, [i]: {...state, status: "accepted"}}))}>
                                        <Plus className="h-3 w-3" />
                                      </Button>
                                      <Button size="icon" variant="ghost" className="h-6 w-6 text-red-500 hover:bg-red-500/20 hover:text-red-400" onClick={() => setRejoinderParas(p => ({...p, [i]: {...state, status: "rejected"}}))}>
                                        <X className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                  <Textarea 
                                    className={`min-h-[100px] text-sm resize-y ${state.status === "accepted" ? "border-green-500/50 bg-green-500/5" : "bg-background"}`}
                                    value={state.text}
                                    onChange={(e) => setRejoinderParas(p => ({...p, [i]: {...state, text: e.target.value}}))}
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
                          The AI will read the Counter Affidavit paragraph by paragraph and suggest highly targeted replies based on the Writ Petition and Court Template.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : generating ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-20 mt-10">
                  <div className="w-24 h-24 mb-8 relative flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-amber-500/20" />
                    <div 
                      className="absolute inset-0 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" 
                    />
                    <Sparkles className="h-10 w-10 text-amber-500 animate-pulse" />
                  </div>
                  <h2 className="text-2xl font-bold mb-3">AI is Drafting your Petition</h2>
                  <p className="text-muted-foreground mb-10 max-w-md">
                    Analyzing case facts, applying legal precedents, and structuring the document...
                  </p>
                  
                  <div className="w-full max-w-md bg-muted/50 rounded-full h-3 overflow-hidden border border-border/50">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-orange-600 transition-all duration-300 ease-out"
                      style={{ width: `${generateProgress}%` }}
                    />
                  </div>
                  <div className="w-full max-w-md flex justify-between mt-3 text-xs font-medium text-muted-foreground">
                    <span>{generateProgress < 30 ? "Extracting facts..." : generateProgress < 70 ? "Structuring arguments..." : "Finalizing draft..."}</span>
                    <span>{generateProgress}%</span>
                  </div>
                </div>
              ) : editorContent ? (
                <div className="space-y-6 pb-20">
                  <div className="flex justify-between items-center bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                    <div>
                      <h3 className="font-semibold text-amber-500 flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        AI Draft Ready
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Review and edit your draft below, then download it as a PDF.
                      </p>
                    </div>
                    <Button 
                      onClick={() => handleExport("pdf")}
                      className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white border-0 shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download PDF
                    </Button>
                  </div>
                  <div className="prose prose-invert prose-sm max-w-none">
                    <Textarea
                      value={editorContent}
                      onChange={(e) => setEditorContent(e.target.value)}
                      className="min-h-[600px] h-full bg-transparent border-0 resize-none focus-visible:ring-0 text-sm leading-relaxed font-serif whitespace-pre-wrap overflow-y-auto custom-scrollbar"
                      placeholder="Your legal document will appear here..."
                    />
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 mt-10">
                  <FileText className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Draft Yet</h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Use the AI panel on the right to generate your first draft,
                    <br />or start writing directly.
                  </p>
                  <Button
                    onClick={() => {
                      setAiTab("generate");
                      setEditorContent("");
                    }}
                    className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0"
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate with AI
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT — AI PANEL */}
        <div className="w-80 border-l border-border/50 flex flex-col shrink-0 bg-card/20 overflow-hidden">
          <Tabs value={aiTab} onValueChange={(v) => setAiTab(v || "")} className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="w-full justify-start rounded-none border-b border-border/50 bg-transparent h-10 px-2">
              <TabsTrigger value="generate" className="text-xs data-[state=active]:text-amber-500">
                <Sparkles className="mr-1 h-3 w-3" />
                Generate
              </TabsTrigger>
              <TabsTrigger value="rejoinder" className="text-xs data-[state=active]:text-amber-500">
                <GitCompare className="mr-1 h-3 w-3" />
                Rejoinder
              </TabsTrigger>
              <TabsTrigger value="objection" className="text-xs data-[state=active]:text-amber-500">
                <Shield className="mr-1 h-3 w-3" />
                Objection
              </TabsTrigger>
              <TabsTrigger value="chat" className="text-xs data-[state=active]:text-amber-500">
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
                    <Select value={rejoinderCounterDocId} onValueChange={(v) => setRejoinderCounterDocId(v || "")}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Select Counter Affidavit" />
                      </SelectTrigger>
                      <SelectContent>
                        {documents.filter(d => d.document_type === "counter_affidavit").map(d => (
                          <SelectItem key={d.id} value={d.id.toString()}>{d.original_filename}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-xs">Writ Petition (Optional)</Label>
                    <Select value={rejoinderWritDocId} onValueChange={(v) => setRejoinderWritDocId(v || "none")}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Select Writ Petition" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {documents.filter(d => d.document_type === "writ_petition").map(d => (
                          <SelectItem key={d.id} value={d.id.toString()}>{d.original_filename}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs flex items-center justify-between">
                      Instructions <span className="text-[10px] text-muted-foreground font-normal">Optional</span>
                    </Label>
                    <Textarea
                      value={rejoinderInstructions}
                      onChange={(e) => setRejoinderInstructions(e.target.value)}
                      placeholder="e.g. Deny the allegations of delay heavily..."
                      className="min-h-[80px] h-auto resize-y text-xs bg-background/50"
                    />
                  </div>

                  <Button
                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0"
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
                    <Select value={draftType} onValueChange={(v) => setDraftType(v || "")}>
                      <SelectTrigger className="h-9">
                        <SelectValue />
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
                      placeholder="e.g., Focus on Article 311(2). Argue that principles of natural justice were violated. Cite recent Allahabad HC judgments..."
                      value={draftInstructions}
                      onChange={(e) => setDraftInstructions(e.target.value)}
                      rows={4}
                      className="text-sm"
                    />
                  </div>

                  <Button
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white border-0"
                    onClick={handleGenerateDraft}
                    disabled={generating}
                  >
                    {generating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Generate Draft
                      </>
                    )}
                  </Button>

                  {documents.length === 0 && (
                    <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3">
                      <p className="text-xs text-amber-400">
                        💡 Upload case documents first for better AI drafts.
                        The AI uses your documents to extract facts, dates, and legal references.
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Court Objection Tab */}
            <TabsContent value="objection" className="flex-1 flex flex-col mt-0 overflow-hidden data-[state=active]:flex">
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="p-4 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Court Objection Text</Label>
                    <Textarea
                      placeholder="Paste the court objection here..."
                      value={objectionText}
                      onChange={(e) => setObjectionText(e.target.value)}
                      rows={6}
                      className="text-sm"
                    />
                  </div>

                  <Button
                    className="w-full bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white border-0"
                    onClick={handleObjection}
                    disabled={processingObjection}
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
                      <p className="text-xs font-semibold text-amber-500">Analysis Result</p>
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
                              <p className="text-xs text-red-400 font-medium">Before:</p>
                              <div className="text-xs bg-red-500/10 rounded p-2 border border-red-500/20">
                                {obj.original_text}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <p className="text-xs text-green-400 font-medium">After:</p>
                              <div className="text-xs bg-green-500/10 rounded p-2 border border-green-500/20">
                                {obj.revised_text}
                              </div>
                            </div>

                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full text-xs h-7"
                              onClick={() => {
                                setEditorContent((prev) => {
                                  if (!prev.includes(obj.original_text)) {
                                    // Try normalizing whitespace if exact match fails
                                    const normalize = (s: string) => s.replace(/\s+/g, ' ').trim();
                                    const normOriginal = normalize(obj.original_text);
                                    
                                    // Basic fallback: just warn the user if we can't find it
                                    setTimeout(() => toast.error("Could not find the exact text in the editor! The AI might have slightly misquoted it. Please replace manually."), 100);
                                    return prev;
                                  }
                                  
                                  setTimeout(() => toast.success("Revision applied successfully!"), 100);
                                  return prev.replace(obj.original_text, obj.revised_text);
                                });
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
            <TabsContent value="chat" className="flex-1 flex flex-col mt-0 overflow-hidden data-[state=active]:flex">
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="p-4 space-y-3">
                  {chatMessages.length === 0 && (
                    <div className="text-center py-8">
                      <MessageSquare className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-xs text-muted-foreground mb-4">
                        Ask questions about your case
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
                            className="w-full text-xs h-8 justify-start"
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
                          msg.role === "user"
                            ? "bg-amber-500/20 text-amber-100"
                            : "bg-muted/50"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  ))}

                  {chatting && (
                    <div className="flex justify-start">
                      <div className="bg-muted/50 rounded-lg p-3">
                        <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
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
                    placeholder="Ask about your case..."
                    className="flex-1 h-8 text-xs"
                    disabled={chatting}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="h-8 w-8 bg-amber-500 hover:bg-amber-600 text-white shrink-0"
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
