"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Bot, HelpCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/auth-store";
import { casesApi } from "@/lib/api";
import Image from "next/image";

interface Message {
  role: "user" | "assistant";
  content: string;
  cta?: { label: string; href: string };
}

export default function ChatbotWidget() {
  const router = useRouter();
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");
  const { user, isAuthenticated } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [caseCount, setCaseCount] = useState<number>(0);
  const [greeting, setGreeting] = useState("How can I help you?");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch case count to customize suggested questions
  useEffect(() => {
    if (isAuthenticated) {
      casesApi.list({ page_size: 1 })
        .then((res) => {
          setCaseCount(res.total || 0);
        })
        .catch(() => {
          setCaseCount(0);
        });
    }
  }, [isAuthenticated]);

  // Listen for dashboard search bar trigger
  useEffect(() => {
    const handleOpenEvent = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      setIsOpen(true);
      if (customEvent.detail) {
        // Delay slightly to ensure widget is ready and state updates
        setTimeout(() => {
          handleSend(customEvent.detail);
        }, 100);
      }
    };
    window.addEventListener("open-assistant-chat", handleOpenEvent);
    return () => window.removeEventListener("open-assistant-chat", handleOpenEvent);
  }, [isAuthenticated]);

  // Set greeting based on time of day
  useEffect(() => {
    if (user?.full_name) {
      const hour = new Date().getHours();
      let timeOfDay = "Good morning";
      if (hour >= 12 && hour < 17) timeOfDay = "Good afternoon";
      else if (hour >= 17) timeOfDay = "Good evening";
      
      setGreeting(`${timeOfDay}, ${user.full_name.split(" ")[0]}.`);
    }
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Process NLU locally to guarantee no legal hallucination and perfect navigation support
  const processQuery = (query: string): Message => {
    const q = query.toLowerCase().trim();

    // 0. Greetings
    if (q === "hi" || q === "hello" || q === "hey" || q === "greetings" || q === "hi there" || q === "good morning" || q === "good afternoon") {
      return {
        role: "assistant",
        content: "Hi, I'm your AI legal assistant. I can help you navigate the platform and manage your cases.",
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
      q.includes("create") && (q.includes("case") || q.includes("matter")) ||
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
        content: "You can find your saved drafts under My Cases.",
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
        content: "Go to Settings → Preferences → Courts to update your jurisdictions.",
        cta: { label: "Open Settings", href: "/dashboard/settings" },
      };
    }

    // 9. templates
    if (
      q.includes("template") ||
      q.includes("templates")
    ) {
      return {
        role: "assistant",
        content: "Access court-specific templates under Settings → Templates.",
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

  const handleSend = (text: string = input) => {
    if (!text.trim()) return;

    const userMessage: Message = { role: "user", content: text };
    const botResponse = processQuery(text);

    setMessages((prev) => [...prev, userMessage, botResponse]);
    setInput("");
  };

  const handleSuggestedClick = (q: string) => {
    handleSend(q);
  };

  const handleCtaClick = (href: string) => {
    setIsOpen(false);
    router.push(href);
  };

  const getSuggestedQuestions = () => {
    if (caseCount === 0) {
      return [
        "How do I create my first case?",
        "Where do I upload documents?",
      ];
    } else {
      return [
        "How do I add documents?",
        "Where is the Legal Library?",
      ];
    }
  };

  return (
    <>
      {/* Floating Chat Trigger */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed z-50 h-[56px] w-[56px] rounded-full bg-black shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-white/10 hover:border-amber-500/50 flex items-center justify-center transition-all hover:scale-105 ${
          isDashboard ? "bottom-[5.5rem] left-[1.1rem]" : "bottom-6 right-6"
        }`}
        whileTap={{ scale: 0.95 }}
      >
        {isOpen ? (
          <X className="h-5 w-5 text-white/70" />
        ) : (
          <div className="relative h-[48px] w-[48px] rounded-full overflow-hidden">
            <img
              src="/lawyer-bands.svg"
              alt="LexDraft AI Onboarding Assistant"
              className="h-full w-full object-contain p-1"
            />
          </div>
        )}
      </motion.button>

      {/* Chatbox Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`fixed z-50 w-[360px] h-[480px] rounded-2xl bg-[#0f0f11] border border-white/5 shadow-2xl flex flex-col overflow-hidden ${
              isDashboard ? "bottom-[9.5rem] left-[1.1rem]" : "bottom-[96px] right-6"
            }`}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-[#141416] border-b border-white/5">
              <div className="relative h-8 w-8 rounded-full overflow-hidden border border-white/10">
                <img
                  src="/lawyer-bands.svg"
                  alt="LexDraft AI Assistant"
                  className="h-full w-full object-contain p-1"
                />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-white">Legal Assistant</p>
                <p className="text-[9px] text-white/40">AI Legal Navigator</p>
              </div>
              <button
                onClick={() => setMessages([])}
                className="text-[10px] text-amber-500/80 hover:text-amber-500 px-2 py-1 rounded bg-[#18181c] border border-white/5"
              >
                Reset
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="space-y-8 pt-6 text-center px-2">
                  <div className="space-y-3">
                    <div className="mx-auto h-12 w-12 rounded-full border border-white/5 bg-[#18181c] flex items-center justify-center mb-4">
                      <img
                        src="/lawyer-bands.svg"
                        alt="LexDraft AI Assistant"
                        className="h-7 w-7 object-contain"
                      />
                    </div>
                    <h3 className="text-lg font-semibold text-white tracking-tight">{greeting}</h3>
                    <p className="text-xs text-white/50 leading-relaxed max-w-[260px] mx-auto">
                      I'm your AI legal assistant. I can help you navigate the platform, find your documents, and manage your workflow effectively.
                    </p>
                  </div>

                  {/* Dynamic Suggestions List */}
                  <div className="space-y-2 max-w-[280px] mx-auto text-left">
                    <p className="text-[9px] text-white/30 uppercase tracking-wider font-semibold mb-3 text-center">Or try asking</p>
                    {getSuggestedQuestions().map((q, i) => (
                      <button
                        key={i}
                        onClick={() => handleSuggestedClick(q)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#141416] border border-white/5 hover:border-amber-500/30 hover:bg-[#18181c] text-xs text-white/70 hover:text-white transition-all"
                      >
                        <span>{q}</span>
                        <ArrowRight className="h-3 w-3 text-white/30 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    {msg.role === "assistant" && (
                      <div className="relative h-6 w-6 rounded-full overflow-hidden border border-white/10 mt-0.5 shrink-0">
                        <img
                          src="/lawyer-bands.svg"
                          alt="AI"
                          className="h-full w-full object-contain p-[2px]"
                        />
                      </div>
                    )}
                    <div className="space-y-2 max-w-[80%]">
                      <div
                        className={`px-3 py-2 rounded-xl text-xs leading-relaxed ${
                          msg.role === "user"
                            ? "bg-amber-500/10 text-white border border-amber-500/20"
                            : "bg-[#141416] text-white/80 border border-white/5"
                        }`}
                      >
                        {msg.content}
                      </div>

                      {/* Render CTA Button */}
                      {msg.role === "assistant" && msg.cta && (
                        <Button
                          onClick={() => handleCtaClick(msg.cta!.href)}
                          className="h-8 px-3 text-[10px] font-bold bg-amber-500 text-black hover:bg-amber-600 rounded-lg w-full flex items-center justify-center"
                        >
                          {msg.cta.label}
                        </Button>
                      )}

                      {/* Render Unknown query suggestions */}
                      {msg.role === "assistant" && !msg.cta && msg.content.includes("not sure") && (
                        <div className="space-y-1 w-full pt-1">
                          <button
                            onClick={() => handleCtaClick("/dashboard/cases")}
                            className="w-full py-1.5 rounded-lg border border-white/5 bg-[#141416] hover:bg-[#18181c] text-[10px] text-white/70 hover:text-white transition-colors text-center font-medium"
                          >
                            My Cases
                          </button>
                          <button
                            onClick={() => handleCtaClick("/dashboard/library")}
                            className="w-full py-1.5 rounded-lg border border-white/5 bg-[#141416] hover:bg-[#18181c] text-[10px] text-white/70 hover:text-white transition-colors text-center font-medium"
                          >
                            Legal Library
                          </button>
                          <button
                            onClick={() => handleCtaClick("/dashboard/settings")}
                            className="w-full py-1.5 rounded-lg border border-white/5 bg-[#141416] hover:bg-[#18181c] text-[10px] text-white/70 hover:text-white transition-colors text-center font-medium"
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
            <div className="p-3 bg-[#141416] border-t border-white/5">
              <div className="flex items-center gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                  placeholder="Ask me anything..."
                  className="flex-1 h-9 px-3 bg-[#18181c] border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-amber-500/50 transition-colors"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim()}
                  className="h-9 w-9 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-30 text-black flex items-center justify-center transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
