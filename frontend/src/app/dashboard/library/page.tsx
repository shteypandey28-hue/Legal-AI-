"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BookOpen, Search, ChevronRight, ChevronDown, FileText, Scale, Library, 
  BookmarkPlus, Share2, Printer, Download, Sparkles, MessageSquare, Send, X, ShieldAlert,
  Gavel, FileClock, History
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

// ── Mock Data ────────────────────────────────────────────────────────
const MOCK_DOCUMENTS = {
  "article-311": {
    type: "article",
    id: "article-311",
    title: "Article 311 of the Constitution of India",
    number: "311",
    text: "Dismissal, removal or reduction in rank of persons employed in civil capacities under the Union or a State.\n\n(1) No person who is a member of a civil service of the Union or an all-India service or a civil service of a State or holds a civil post under the Union or a State shall be dismissed or removed by an authority subordinate to that by which he was appointed.\n\n(2) No such person as aforesaid shall be dismissed or removed or reduced in rank except after an inquiry in which he has been informed of the charges against him and given a reasonable opportunity of being heard in respect of those charges...",
    simple_explanation: "A government employee cannot be fired by someone lower in rank than the person who hired them. They also cannot be fired or demoted without a proper inquiry where they are told what they did wrong and given a chance to defend themselves.",
    when_applicable: "Applicable in all departmental proceedings leading to major penalties (Dismissal, Removal, Reduction in Rank).",
    important_judgments: ["Tulsiram Patel Case (1985)", "Managing Director, ECIL v. B. Karunakar (1993)"],
    related_rules: ["UP CCA Rules, 1999"],
    lawyer_notes: "Always check the appointing authority in suspension/dismissal orders. If the terminating officer is subordinate, the order is void ab initio."
  },
  "rule-upcca": {
    type: "rule",
    id: "rule-upcca",
    title: "U.P. Government Servant (Discipline and Appeal) Rules, 1999",
    number: "Rule 7",
    department: "Department of Personnel, U.P.",
    text: "Procedure for imposing major penalties. Whenever the disciplinary authority is of the opinion that there are grounds for inquiring into the truth of any imputation of misconduct or misbehaviour against a Government servant, it may itself inquire into, or appoint an authority to inquire into the truth thereof...",
    summary: "Mandates the exact procedure for conducting a departmental inquiry before imposing major penalties. Requires charge sheet, opportunity to reply, and oral inquiry if requested.",
    practical_examples: "If a charge sheet is served but no inquiry officer is appointed to examine witnesses, it's a fatal flaw under Rule 7.",
    related_articles: ["Article 311(2)"]
  },
  "judgment-karunakar": {
    type: "judgment",
    id: "judgment-karunakar",
    title: "Managing Director, ECIL, Hyderabad v. B. Karunakar",
    court: "Supreme Court of India",
    judge: "K. Ramaswamy, B.P. Jeevan Reddy",
    citation: "(1993) 4 SCC 727",
    facts: "The issue was whether the report of the Inquiry Officer must be furnished to the delinquent employee before the disciplinary authority passes the final order.",
    issues: "Is the failure to supply the inquiry report a violation of natural justice (Article 311)?",
    held: "Yes. The inquiry report must be supplied to the employee, and they must be given a chance to represent against it before a penalty is imposed.",
    ratio_decidendi: "Right to represent against the findings of the Inquiry Officer is an integral part of the reasonable opportunity of being heard.",
    relevant_articles: ["Article 311(2)", "Article 14"]
  }
};

const CATEGORIES = [
  {
    title: "Constitution of India",
    items: [
      { id: "article-311", label: "Article 311 (Dismissal)" },
      { id: "article-14", label: "Article 14 (Equality)" },
      { id: "article-226", label: "Article 226 (Writ)" }
    ]
  },
  {
    title: "Service Rules (U.P.)",
    items: [
      { id: "rule-upcca", label: "CCA Rules, 1999" },
      { id: "rule-pension", label: "U.P. Retirement Benefits Rules" },
      { id: "rule-leave", label: "Financial Handbook (Leave)" }
    ]
  },
  {
    title: "Landmark Judgments",
    items: [
      { id: "judgment-karunakar", label: "ECIL v. B. Karunakar (Inquiry Report)" },
      { id: "judgment-tulsiram", label: "Tulsiram Patel (Exceptions to 311)" }
    ]
  }
];

// ── Components ───────────────────────────────────────────────────────

export default function LegalKnowledgeLibrary() {
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>("Constitution of India");

  const handleBookClick = () => {
    setIsLibraryOpen(true);
    // Open default document
    setTimeout(() => setActiveDocumentId("article-311"), 800);
  };

  const activeDoc = activeDocumentId ? MOCK_DOCUMENTS[activeDocumentId as keyof typeof MOCK_DOCUMENTS] : null;

  // --- Landing Animation View ---
  if (!isLibraryOpen) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#050508] overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/10 via-[#050508] to-[#050508]" />
        
        <motion.div 
          className="relative z-10 flex flex-col items-center cursor-pointer group"
          onClick={handleBookClick}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {/* Glowing Book Icon */}
          <div className="relative">
            <div className="absolute inset-0 bg-amber-500/40 blur-[50px] rounded-full group-hover:bg-amber-500/60 transition-all duration-500" />
            <motion.div
              animate={{ 
                y: [0, -10, 0],
                rotateY: [0, 10, -10, 0]
              }}
              transition={{ 
                duration: 4, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="relative"
            >
              <Library className="h-40 w-40 text-amber-500 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" strokeWidth={1} />
            </motion.div>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center mt-12"
          >
            <h1 className="text-4xl font-black text-white tracking-widest uppercase mb-4">Legal Knowledge Library</h1>
            <p className="text-amber-500/80 font-medium tracking-widest text-sm flex items-center gap-2 justify-center">
              <Sparkles className="h-4 w-4" /> CLICK TO OPEN THE ARCHIVES
            </p>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // --- 3-Pane Library View ---
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="h-screen flex bg-[#050508] text-white overflow-hidden"
    >
      {/* ── LEFT PANE: Categories & Search ── */}
      <div className="w-80 border-r border-white/5 bg-background/50 backdrop-blur-xl flex flex-col shrink-0">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3 mb-6 text-amber-500">
            <Library className="h-6 w-6" />
            <h2 className="font-bold text-lg">Legal Library</h2>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <Input 
              placeholder="Semantic search..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-black/50 border-white/10 h-10 rounded-xl focus-visible:ring-amber-500/50"
            />
          </div>
        </div>
        
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-2">
            {CATEGORIES.map((category) => (
              <div key={category.title} className="mb-2">
                <button 
                  onClick={() => setExpandedCategory(expandedCategory === category.title ? null : category.title)}
                  className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-white/5 text-sm font-bold text-white/80 transition-colors"
                >
                  {category.title}
                  <ChevronDown className={`h-4 w-4 transition-transform ${expandedCategory === category.title ? "rotate-180 text-amber-500" : ""}`} />
                </button>
                <AnimatePresence>
                  {expandedCategory === category.title && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pl-4 py-2 space-y-1 border-l border-white/10 ml-3">
                        {category.items.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => setActiveDocumentId(item.id)}
                            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-all ${
                              activeDocumentId === item.id 
                                ? "bg-amber-500/10 text-amber-400 font-medium border border-amber-500/20" 
                                : "text-white/60 hover:text-white hover:bg-white/5"
                            }`}
                          >
                            {item.id.includes("article") && <Scale className="h-3.5 w-3.5 shrink-0" />}
                            {item.id.includes("rule") && <FileText className="h-3.5 w-3.5 shrink-0" />}
                            {item.id.includes("judgment") && <Gavel className="h-3.5 w-3.5 shrink-0" />}
                            <span className="truncate">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* ── CENTER PANE: Document Viewer ── */}
      <div className="flex-1 flex flex-col relative bg-[url('/mesh.png')] bg-cover bg-center">
        <div className="absolute inset-0 bg-[#050508]/90 backdrop-blur-3xl" />
        
        {/* Header Toolbar */}
        <div className="h-16 border-b border-white/5 bg-background/50 flex items-center justify-between px-6 shrink-0 relative z-10">
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="bg-white/5 border-white/10 text-white/70 uppercase tracking-widest text-[10px]">
              {activeDoc?.type || "Select Document"}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-white/60 hover:text-white"><BookmarkPlus className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="text-white/60 hover:text-white"><Share2 className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="text-white/60 hover:text-white"><Printer className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="text-white/60 hover:text-white"><Download className="h-4 w-4" /></Button>
            <Button 
              className="ml-2 bg-gradient-to-r from-amber-500 to-orange-600 text-black hover:opacity-90 transition-opacity"
              onClick={() => setChatOpen(!chatOpen)}
            >
              <Sparkles className="h-4 w-4 mr-2" /> Ask AI
            </Button>
          </div>
        </div>

        {/* Document Content */}
        <ScrollArea className="flex-1 relative z-10">
          <div className="max-w-4xl mx-auto p-12">
            <AnimatePresence mode="wait">
              {activeDoc ? (
                <motion.div
                  key={activeDoc.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-12"
                >
                  
                  {/* Article Specific Viewer */}
                  {activeDoc.type === "article" && (
                    <>
                      <div>
                        <h1 className="text-5xl font-black mb-4 leading-tight">{activeDoc.title}</h1>
                        <div className="flex items-center gap-4 text-sm text-white/50 font-medium">
                          <span className="flex items-center gap-1"><Scale className="h-4 w-4" /> Constitution of India</span>
                          <span>Part XIV</span>
                        </div>
                      </div>
                      
                      <div className="prose prose-invert max-w-none">
                        <div className="p-8 rounded-2xl bg-white/5 border border-white/10 text-lg leading-relaxed font-serif">
                          {(activeDoc as any).text.split('\n').map((para: string, i: number) => (
                            <p key={i} className={i > 0 ? "mt-4" : ""}>{para}</p>
                          ))}
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                          <h3 className="font-bold text-amber-500 flex items-center gap-2 mb-3">
                            <Sparkles className="h-5 w-5" /> AI Simple Explanation
                          </h3>
                          <p className="text-sm text-amber-500/90 leading-relaxed">{(activeDoc as any).simple_explanation}</p>
                        </div>
                        <div className="p-6 rounded-2xl bg-blue-500/10 border border-blue-500/20">
                          <h3 className="font-bold text-blue-400 flex items-center gap-2 mb-3">
                            <ShieldAlert className="h-5 w-5" /> When Applicable
                          </h3>
                          <p className="text-sm text-blue-400/90 leading-relaxed">{(activeDoc as any).when_applicable}</p>
                        </div>
                      </div>
                      
                      <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                        <h3 className="font-bold flex items-center gap-2 mb-4"><Gavel className="h-5 w-5 text-white/50" /> Important Judgments</h3>
                        <ul className="space-y-2">
                          {(activeDoc as any).important_judgments?.map((j: string) => (
                            <li key={j} className="text-sm text-amber-400 hover:underline cursor-pointer flex items-center gap-2">
                              <ChevronRight className="h-3 w-3" /> {j}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="p-6 rounded-2xl bg-[#1e1e1e] border-l-4 border-amber-500 shadow-xl relative">
                        <div className="absolute top-0 right-0 bg-amber-500 text-black text-[10px] font-bold px-2 py-1 uppercase rounded-bl-lg">Private Note</div>
                        <h3 className="font-bold flex items-center gap-2 mb-2"><FileText className="h-4 w-4" /> Lawyer Notes</h3>
                        <p className="text-sm text-white/70 italic">{(activeDoc as any).lawyer_notes}</p>
                      </div>
                    </>
                  )}

                  {/* Judgment Specific Viewer */}
                  {activeDoc.type === "judgment" && (
                    <>
                      <div className="text-center border-b border-white/10 pb-10">
                        <Badge variant="outline" className="mb-6">{(activeDoc as any).court}</Badge>
                        <h1 className="text-4xl font-black mb-4 leading-tight">{activeDoc.title}</h1>
                        <p className="text-lg text-amber-500 font-serif italic mb-2">{(activeDoc as any).citation}</p>
                        <p className="text-sm text-white/50">Coram: {(activeDoc as any).judge}</p>
                      </div>

                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xl font-bold mb-3 border-b border-white/10 pb-2">Facts of the Case</h3>
                          <p className="text-white/80 leading-relaxed font-serif">{(activeDoc as any).facts}</p>
                        </div>
                        <div>
                          <h3 className="text-xl font-bold mb-3 border-b border-white/10 pb-2">Issues Framed</h3>
                          <p className="text-white/80 leading-relaxed font-serif">{(activeDoc as any).issues}</p>
                        </div>
                        <div className="p-8 bg-amber-500/5 border border-amber-500/20 rounded-2xl">
                          <h3 className="text-xl font-bold mb-3 text-amber-500">Ratio Decidendi</h3>
                          <p className="text-amber-100 leading-relaxed font-serif text-lg">{(activeDoc as any).ratio_decidendi}</p>
                        </div>
                        <div>
                          <h3 className="text-xl font-bold mb-3 border-b border-white/10 pb-2">Held</h3>
                          <p className="text-white/80 leading-relaxed font-serif">{(activeDoc as any).held}</p>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Rule Specific Viewer */}
                  {activeDoc.type === "rule" && (
                    <>
                      <div>
                        <Badge className="mb-4 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30">{(activeDoc as any).department}</Badge>
                        <h1 className="text-4xl font-black mb-2">{activeDoc.title}</h1>
                        <p className="text-xl text-white/60 mb-8">{(activeDoc as any).number}</p>
                      </div>

                      <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/20 mb-8">
                        <h3 className="font-bold text-amber-500 mb-2">Rule Summary</h3>
                        <p className="text-amber-500/90 leading-relaxed">{(activeDoc as any).summary}</p>
                      </div>

                      <div className="p-8 rounded-2xl bg-white/5 border border-white/10 text-lg leading-relaxed font-serif mb-8">
                        {(activeDoc as any).text}
                      </div>

                      <div className="p-6 rounded-2xl border border-white/10">
                        <h3 className="font-bold flex items-center gap-2 mb-2 text-white/70">
                          <FileClock className="h-5 w-5" /> Practical Application
                        </h3>
                        <p className="text-white/80 italic">{(activeDoc as any).practical_examples}</p>
                      </div>
                    </>
                  )}

                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-white/30 pt-32">
                  <Library className="h-16 w-16 mb-4 opacity-20" />
                  <p>Select a document from the library to begin reading.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </div>

      {/* ── RIGHT PANE: AI Chat & Related ── */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 400, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-l border-white/5 bg-background/80 backdrop-blur-2xl flex flex-col shrink-0"
          >
            <div className="h-16 border-b border-white/5 flex items-center justify-between px-4 shrink-0">
              <div className="flex items-center gap-2 text-amber-500 font-bold">
                <Sparkles className="h-5 w-5" /> Library AI Assistant
              </div>
              <Button variant="ghost" size="icon" onClick={() => setChatOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-sm text-amber-500/90 leading-relaxed">
                  Hi! I'm your Legal Knowledge AI. You are currently viewing <strong>{activeDoc?.title || "the library"}</strong>. 
                  <br/><br/>
                  Ask me anything about it, or ask me to find related judgments and rules!
                </div>
                
                {/* Contextual Prompts */}
                {activeDoc && (
                  <div className="space-y-2 mt-4">
                    <p className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Suggested Questions</p>
                    <button className="w-full text-left p-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white/80 transition-colors">
                      Explain this in simple terms.
                    </button>
                    <button className="w-full text-left p-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white/80 transition-colors">
                      What are the most recent Supreme Court judgments citing this?
                    </button>
                    <button className="w-full text-left p-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white/80 transition-colors">
                      Draft a legal argument using this document.
                    </button>
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="p-4 border-t border-white/5 bg-black/20">
              <div className="relative">
                <Input 
                  placeholder="Ask a legal question..." 
                  className="pr-10 bg-black/50 border-white/10 rounded-xl"
                />
                <Button size="icon" variant="ghost" className="absolute right-1 top-1 h-8 w-8 text-amber-500 hover:bg-amber-500/20">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
