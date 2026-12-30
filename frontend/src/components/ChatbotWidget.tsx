"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { Send, HelpCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/auth-store";
import { casesApi } from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
  cta?: { label: string; href: string };
}

export default function ChatbotWidget() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [caseCount, setCaseCount] = useState<number>(0);
  const greeting = "How can I help" + (user?.full_name ? ", " + user.full_name.split(" ")[0] : "") + "?";
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch case count to customize suggested questions
  useEffect(() => {
    if (isAuthenticated) {
      casesApi
        .list({ page_size: 1 })
        .then((res) => {
          setCaseCount(res.total || 0);
        })
        .catch(() => {
          setCaseCount(0);
        });
    }
  }, [isAuthenticated]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (text: string = input) => {
    if (!text.trim()) return;

    const userMessage: Message = { role: "user", content: text };
    const botResponse = processQuery(text);

    setMessages((prev) => [...prev, userMessage, botResponse]);
    setInput("");
  };

  useEffect(() => {
    const open = (e: Event) => {
      setIsOpen(true);
      const text = (e as CustomEvent<string>).detail;
      if (text) setMessages((prev) => [...prev, { role: "user", content: text }, processQuery(text)]);
    };
    window.addEventListener("open-assistant-chat", open);
    return () => window.removeEventListener("open-assistant-chat", open);
  }, []);

  const handleSuggestedClick = (q: string) => {
    handleSend(q);
  };

  const handleCtaClick = (href: string) => {
    setIsOpen(false);
    router.push(href);
  };

  const getSuggestedQuestions = () => {
    if (caseCount === 0) {
      return ["How do I create my first case?", "Where do I upload documents?"];
    } else {
      return ["How do I add documents?", "Where is the Legal Library?"];
    }
  };

  return (
    <>
      <Button
        size="icon"
        variant="ghost"
        title="Workspace guide"
        aria-label="Open workspace guide"
        onClick={() => setIsOpen(true)}
      >
        <HelpCircle />
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md flex flex-col h-[min(560px,86dvh)] overflow-hidden gap-0 p-0">
          {/* Header */}
          <div className="flex items-center gap-3 pl-4 pr-12 py-3 bg-muted border-b border-border">
            <div className="relative h-8 w-8 rounded-full overflow-hidden bg-slate-900 border border-border">
              <Image
                width={36}
                height={36}
                unoptimized
                src="/lawyer-bands.svg"
                alt="LexDraft AI Assistant"
                className="h-full w-full object-contain p-1"
              />
            </div>
            <div className="flex-1">
              <DialogTitle>Workspace guide</DialogTitle>
              <p className="text-xs text-muted-foreground">Navigation and onboarding</p>
            </div>
            <button
              onClick={() => setMessages([])}
              className="text-xs text-brand hover:text-brand px-2 py-1 rounded bg-muted border border-border"
            >
              Reset
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="space-y-8 pt-6 text-center px-2">
                <div className="space-y-3">
                  <div className="mx-auto h-12 w-12 rounded-full border border-border bg-muted flex items-center justify-center mb-4">
                    <Image
                      width={36}
                      height={36}
                      unoptimized
                      src="/lawyer-bands.svg"
                      alt="LexDraft AI Assistant"
                      className="h-7 w-7 object-contain"
                    />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground tracking-tight">{greeting}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed max-w-[260px] mx-auto">
                    I can help you find a case, upload a document or get started with LexDraft.
                  </p>
                </div>

                {/* Dynamic Suggestions List */}
                <div className="space-y-2 max-w-[280px] mx-auto text-left">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-3 text-center">
                    Or try asking
                  </p>
                  {getSuggestedQuestions().map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleSuggestedClick(q)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-muted border border-border hover:border-amber-500/30 hover:bg-muted text-xs text-muted-foreground hover:text-foreground transition-all"
                    >
                      <span>{q}</span>
                      <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="relative h-6 w-6 rounded-full overflow-hidden bg-slate-900 border border-border mt-0.5 shrink-0">
                      <Image
                        width={36}
                        height={36}
                        unoptimized
                        src="/lawyer-bands.svg"
                        alt="AI"
                        className="h-full w-full object-contain p-[2px]"
                      />
                    </div>
                  )}
                  <div className="space-y-2 max-w-[80%] break-words">
                    <div
                      className={`px-3 py-2 rounded-xl text-xs leading-relaxed ${
                        msg.role === "user"
                          ? "bg-amber-500/10 text-foreground border border-amber-500/20"
                          : "bg-muted text-muted-foreground border border-border"
                      }`}
                    >
                      {msg.content}
                    </div>

                    {/* Render CTA Button */}
                    {msg.role === "assistant" && msg.cta && (
                      <Button
                        onClick={() => handleCtaClick(msg.cta!.href)}
                        className="h-8 px-3 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg w-full flex items-center justify-center"
                      >
                        {msg.cta.label}
                      </Button>
                    )}

                    {/* Render Unknown query suggestions */}
                    {msg.role === "assistant" && !msg.cta && msg.content.includes("not sure") && (
                      <div className="space-y-1 w-full pt-1">
                        <button
                          onClick={() => handleCtaClick("/dashboard/cases")}
                          className="w-full py-1.5 rounded-lg border border-border bg-muted hover:bg-muted text-xs text-muted-foreground hover:text-foreground transition-colors text-center font-medium"
                        >
                          My Cases
                        </button>
                        <button
                          onClick={() => handleCtaClick("/dashboard/library")}
                          className="w-full py-1.5 rounded-lg border border-border bg-muted hover:bg-muted text-xs text-muted-foreground hover:text-foreground transition-colors text-center font-medium"
                        >
                          Legal Library
                        </button>
                        <button
                          onClick={() => handleCtaClick("/dashboard/settings")}
                          className="w-full py-1.5 rounded-lg border border-border bg-muted hover:bg-muted text-xs text-muted-foreground hover:text-foreground transition-colors text-center font-medium"
                        >
                          Settings
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <div className="p-3 bg-muted border-t border-border">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                placeholder="Ask how to use LexDraft…"
                className="min-w-0 flex-1 h-9 px-3 bg-muted border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-amber-500/50 transition-colors"
              />
              <button
                aria-label="Send question"
                onClick={() => handleSend()}
                disabled={!input.trim()}
                className="h-9 w-9 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-40 text-primary-foreground flex items-center justify-center transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Process NLU locally to guarantee no legal hallucination and perfect navigation support
const processQuery = (query: string): Message => {
  const q = query.toLowerCase().trim();

  // 0. Greetings
  if (
    q === "hi" ||
    q === "hello" ||
    q === "hey" ||
    q === "greetings" ||
    q === "hi there" ||
    q === "good morning" ||
    q === "good afternoon"
  ) {
    return {
      role: "assistant",
      content:
        "Hi, I'm your workspace guide. I can help you navigate the platform and manage your cases.",
    };
  }

  // 1. Legal Questions Detection
  if (
    q.includes("article") ||
    q.includes("section") ||
    q.includes("act") ||
    q.includes("judgment") ||
    q.includes("rule") ||
    q.includes("precedent") ||
    q.includes("court order") ||
    q.includes("objection") ||
    q.includes("case law") ||
    q.includes("suspension") ||
    q.includes("pension") ||
    q.includes("dismissal") ||
    q.includes("constitutional") ||
    q.includes("civil") ||
    q.includes("criminal")
  ) {
    return {
      role: "assistant",
      content: "That's a legal question. You can explore it through the Legal Library.",
      cta: { label: "Open Legal Library", href: "/dashboard/library" },
    };
  }

  // 2. What can I do here / features
  if (
    q.includes("what can i do") ||
    q.includes("what is this") ||
    q.includes("lexdraft") ||
    q.includes("capabilities") ||
    q.includes("features") ||
    q.includes("explore")
  ) {
    return {
      role: "assistant",
      content: "You can manage your workspace and explore the tools available from your dashboard.",
      cta: { label: "Explore Dashboard", href: "/dashboard" },
    };
  }

  // 3. New Case / Create Case
  if (
    (q.includes("create") && (q.includes("case") || q.includes("matter"))) ||
    q.includes("new case") ||
    q.includes("add case") ||
    q.includes("start case")
  ) {
    return {
      role: "assistant",
      content: "Go to My Cases → New Case and enter the basic case details.",
      cta: { label: "Create New Case", href: "/dashboard/cases/new" },
    };
  }

  // 4. Upload Documents
  if (
    q.includes("upload") ||
    q.includes("add document") ||
    q.includes("file") ||
    q.includes("files") ||
    q.includes("pdf") ||
    q.includes("docx")
  ) {
    return {
      role: "assistant",
      content: "Open your case and select Documents → Upload.",
      cta: { label: "Open My Cases", href: "/dashboard/cases" },
    };
  }

  // 5. My Cases
  if (
    q.includes("case") ||
    q.includes("cases") ||
    q.includes("my case") ||
    q.includes("show my case") ||
    q.includes("where is my case")
  ) {
    return {
      role: "assistant",
      content: "You can view all your cases on the My Cases panel.",
      cta: { label: "Open My Cases", href: "/dashboard/cases" },
    };
  }

  // 6. Drafts
  if (
    q.includes("draft") ||
    q.includes("drafts") ||
    q.includes("saved document") ||
    q.includes("rejoinder") ||
    q.includes("writ petition")
  ) {
    return {
      role: "assistant",
      content: "Open a case and choose History to review drafts saved in this session.",
      cta: { label: "Open My Cases", href: "/dashboard/cases" },
    };
  }

  // 7. Library
  if (
    q.includes("library") ||
    q.includes("legal library") ||
    q.includes("acts") ||
    q.includes("rules") ||
    q.includes("judgments")
  ) {
    return {
      role: "assistant",
      content: "You can find it in the left sidebar under Legal Library.",
      cta: { label: "Open Legal Library", href: "/dashboard/library" },
    };
  }

  // 8. Court Preferences / Settings
  if (
    q.includes("setting") ||
    q.includes("settings") ||
    q.includes("preference") ||
    q.includes("preferences") ||
    q.includes("court") ||
    q.includes("courts") ||
    q.includes("change my court") ||
    q.includes("profile") ||
    q.includes("api")
  ) {
    return {
      role: "assistant",
      content: "Open Settings to view your profile and preferred courts.",
      cta: { label: "Open Settings", href: "/dashboard/settings" },
    };
  }

  // 9. templates
  if (q.includes("template") || q.includes("templates")) {
    return {
      role: "assistant",
      content: "Access court-specific templates under Court templates.",
      cta: { label: "Open Templates", href: "/dashboard/settings/templates" },
    };
  }

  // 10. Help / Get Started
  if (
    q.includes("get started") ||
    q.includes("what should i do") ||
    q.includes("help") ||
    q.includes("how to use") ||
    q.includes("first step")
  ) {
    return {
      role: "assistant",
      content: "To get started, create a case portfolio and upload case files.",
      cta: { label: "Create New Case", href: "/dashboard/cases/new" },
    };
  }

  // 11. Fallback / Unknown
  return {
    role: "assistant",
    content: "I'm not sure what you're looking for. I can help you find your way around the workspace.",
  };
};
