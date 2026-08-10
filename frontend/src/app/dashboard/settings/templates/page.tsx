"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { templatesApi } from "@/lib/api";
import { toast } from "sonner";
import { FileText, Plus, ChevronLeft, Save, Trash } from "lucide-react";
import type { CourtTemplate } from "@/types";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";

import { motion } from "framer-motion";

const DEFAULT_TEMPLATES: CourtTemplate[] = [
  {
    id: 1,
    name: "Allahabad High Court (Original)",
    court_name: "High Court of Judicature at Allahabad",
    bench_name: "Principal Bench",
    is_default: true,
    font: "Times New Roman",
    margins: "Standard Legal",
    paragraph_numbering: "1, 2, 3...",
    heading_format: "IN THE HIGH COURT OF JUDICATURE AT ALLAHABAD",
    drafting_conventions: "Formal tone, use 'Hon'ble' for judges, strict margins.",
    prayer_format: "It is, therefore, most respectfully prayed...",
    verification_format: "I, the deponent above-named, do hereby verify...",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 2,
    name: "Allahabad HC (Lucknow Bench)",
    court_name: "High Court of Judicature at Allahabad",
    bench_name: "Lucknow Bench",
    is_default: true,
    font: "Times New Roman",
    margins: "Standard Legal",
    paragraph_numbering: "1, 2, 3...",
    heading_format: "IN THE HIGH COURT OF JUDICATURE AT ALLAHABAD\nSITTING AT LUCKNOW",
    drafting_conventions: "Formal tone, distinct heading for Lucknow sitting.",
    prayer_format: "It is, therefore, most respectfully prayed...",
    verification_format: "I, the deponent above-named, do hereby verify...",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 3,
    name: "Supreme Court of India",
    court_name: "The Supreme Court of India",
    bench_name: "New Delhi",
    is_default: true,
    font: "Arial",
    margins: "Wide Margins",
    paragraph_numbering: "I, II, III...",
    heading_format: "IN THE SUPREME COURT OF INDIA\nORIGINAL/APPELLATE JURISDICTION",
    drafting_conventions: "Highest degree of formality, specific index requirements.",
    prayer_format: "PRAYER: In view of the facts and circumstances...",
    verification_format: "Verified at New Delhi on this day...",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 4,
    name: "U.P. State Public Services Tribunal",
    court_name: "State Public Services Tribunal U.P.",
    bench_name: "Indira Bhawan, Lucknow",
    is_default: true,
    font: "Times New Roman",
    margins: "Standard Legal",
    paragraph_numbering: "1, 2, 3...",
    heading_format: "BEFORE THE HON'BLE U.P. STATE PUBLIC SERVICES TRIBUNAL",
    drafting_conventions: "Focus on service rules and chronology of employment.",
    prayer_format: "Relief sought:",
    verification_format: "Verification clause standard for tribunals...",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 5,
    name: "Central Admin Tribunal (CAT)",
    court_name: "Central Administrative Tribunal",
    bench_name: "Allahabad Bench",
    is_default: true,
    font: "Times New Roman",
    margins: "Standard Legal",
    paragraph_numbering: "1, 2, 3...",
    heading_format: "IN THE CENTRAL ADMINISTRATIVE TRIBUNAL",
    drafting_conventions: "Strict adherence to CAT Rules of Practice.",
    prayer_format: "It is therefore prayed that this Hon'ble Tribunal...",
    verification_format: "Verification as per CAT rules...",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 6,
    name: "District Court - Lucknow",
    court_name: "District & Sessions Court",
    bench_name: "Lucknow",
    is_default: false,
    font: "Courier New",
    margins: "Standard",
    paragraph_numbering: "1, 2, 3...",
    heading_format: "IN THE COURT OF DISTRICT JUDGE, LUCKNOW",
    drafting_conventions: "Standard civil/criminal drafting.",
    prayer_format: "Prayer:",
    verification_format: "Verified...",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 7,
    name: "District Court - Kanpur",
    court_name: "District & Sessions Court",
    bench_name: "Kanpur Nagar",
    is_default: false,
    font: "Times New Roman",
    margins: "Standard",
    paragraph_numbering: "1, 2, 3...",
    heading_format: "IN THE COURT OF DISTRICT JUDGE, KANPUR NAGAR",
    drafting_conventions: "Standard civil/criminal drafting.",
    prayer_format: "Prayer:",
    verification_format: "Verified...",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 8,
    name: "District Court - Varanasi",
    court_name: "District & Sessions Court",
    bench_name: "Varanasi",
    is_default: false,
    font: "Times New Roman",
    margins: "Standard",
    paragraph_numbering: "1, 2, 3...",
    heading_format: "IN THE COURT OF DISTRICT JUDGE, VARANASI",
    drafting_conventions: "Standard civil/criminal drafting.",
    prayer_format: "Prayer:",
    verification_format: "Verified...",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 9,
    name: "Family Court - Allahabad",
    court_name: "Principal Judge, Family Court",
    bench_name: "Allahabad",
    is_default: false,
    font: "Times New Roman",
    margins: "Standard",
    paragraph_numbering: "1, 2, 3...",
    heading_format: "IN THE COURT OF PRINCIPAL JUDGE, FAMILY COURT, ALLAHABAD",
    drafting_conventions: "Focus on mediation and matrimonial facts.",
    prayer_format: "Prayer:",
    verification_format: "Verified...",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 10,
    name: "Custom Template",
    court_name: "Custom Authority / Tribunal",
    bench_name: "Generic",
    is_default: false,
    font: "Arial",
    margins: "Standard",
    paragraph_numbering: "A, B, C...",
    heading_format: "BEFORE THE [AUTHORITY NAME]",
    drafting_conventions: "Customizable conventions for specific niche authorities.",
    prayer_format: "Prayer:",
    verification_format: "Verified...",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export default function TemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<CourtTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedTemplate, setSelectedTemplate] = useState<Partial<CourtTemplate> | null>(null);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const data = await templatesApi.list();
      setTemplates(data.length > 0 ? data : DEFAULT_TEMPLATES);
    } catch (e: any) {
      toast.error(e.message || "Failed to load templates");
      setTemplates(DEFAULT_TEMPLATES); // Fallback on network error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleSave = async () => {
    if (!selectedTemplate?.name || !selectedTemplate?.court_name) {
      toast.error("Name and Court Name are required");
      return;
    }

    try {
      if (selectedTemplate.id) {
        await templatesApi.update(selectedTemplate.id, selectedTemplate);
        toast.success("Template updated successfully");
      } else {
        await templatesApi.create(selectedTemplate);
        toast.success("Template created successfully");
      }
      setSelectedTemplate(null);
      fetchTemplates();
    } catch (e: any) {
      toast.error(e.message || "Failed to save template");
    }
  };

  if (selectedTemplate) {
    return (
      <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setSelectedTemplate(null)}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {selectedTemplate.id ? "Edit Template" : "New Template"}
            </h1>
            <p className="text-muted-foreground mt-1">Configure drafting conventions</p>
          </div>
          <Button className="ml-auto bg-amber-500 hover:bg-amber-600 text-black" onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Template
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Basic Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Template Name</Label>
                <Input 
                  value={selectedTemplate.name || ""} 
                  onChange={e => setSelectedTemplate({...selectedTemplate, name: e.target.value})} 
                  placeholder="e.g. Custom High Court"
                />
              </div>
              <div className="space-y-2">
                <Label>Court Name</Label>
                <Input 
                  value={selectedTemplate.court_name || ""} 
                  onChange={e => setSelectedTemplate({...selectedTemplate, court_name: e.target.value})} 
                  placeholder="e.g. High Court of Judicature"
                />
              </div>
              <div className="space-y-2">
                <Label>Bench Name</Label>
                <Input 
                  value={selectedTemplate.bench_name || ""} 
                  onChange={e => setSelectedTemplate({...selectedTemplate, bench_name: e.target.value})} 
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Formatting</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Font</Label>
                <Input 
                  value={selectedTemplate.font || "Times New Roman"} 
                  onChange={e => setSelectedTemplate({...selectedTemplate, font: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <Label>Paragraph Numbering</Label>
                <Input 
                  value={selectedTemplate.paragraph_numbering || "1, 2, 3"} 
                  onChange={e => setSelectedTemplate({...selectedTemplate, paragraph_numbering: e.target.value})} 
                  placeholder="e.g. 1., i., a."
                />
              </div>
              <div className="space-y-2">
                <Label>Margins</Label>
                <Input 
                  value={selectedTemplate.margins || "Normal"} 
                  onChange={e => setSelectedTemplate({...selectedTemplate, margins: e.target.value})} 
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 md:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Drafting Style</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Heading Format</Label>
                <Textarea 
                  value={selectedTemplate.heading_format || ""} 
                  onChange={e => setSelectedTemplate({...selectedTemplate, heading_format: e.target.value})} 
                  className="bg-transparent"
                />
              </div>
              <div className="space-y-2">
                <Label>Drafting Conventions</Label>
                <Textarea 
                  value={selectedTemplate.drafting_conventions || ""} 
                  onChange={e => setSelectedTemplate({...selectedTemplate, drafting_conventions: e.target.value})} 
                  className="bg-transparent"
                  placeholder="e.g. Never use contractions. Always capitalize Petitioner."
                />
              </div>
              <div className="space-y-2">
                <Label>Prayer Format</Label>
                <Textarea 
                  value={selectedTemplate.prayer_format || ""} 
                  onChange={e => setSelectedTemplate({...selectedTemplate, prayer_format: e.target.value})} 
                  className="bg-transparent min-h-[100px]"
                />
              </div>
              <div className="space-y-2">
                <Label>Verification Block</Label>
                <Textarea 
                  value={selectedTemplate.verification_format || ""} 
                  onChange={e => setSelectedTemplate({...selectedTemplate, verification_format: e.target.value})} 
                  className="bg-transparent min-h-[100px]"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6 text-amber-500" />
            Court Templates
          </h1>
          <p className="text-muted-foreground mt-1">Configure drafting styles for different courts.</p>
        </div>
        <Button className="bg-amber-500 hover:bg-amber-600 text-black" onClick={() => setSelectedTemplate({})}>
          <Plus className="h-4 w-4 mr-2" />
          New Template
        </Button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((t, index) => (
          <motion.div
            key={t.id || `default-${index}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card 
              className="group h-full border-white/5 bg-background/50 hover:bg-[#0c0c14] hover:border-amber-500/50 transition-all duration-300 cursor-pointer overflow-hidden relative shadow-lg"
              onClick={() => setSelectedTemplate(t)}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="relative z-10">
                <div className="flex justify-between items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <FileText className="h-5 w-5 text-amber-500" />
                  </div>
                  {t.is_default && (
                    <Badge variant="secondary" className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5">
                      Default
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-xl mt-4 line-clamp-1 group-hover:text-amber-400 transition-colors">{t.name}</CardTitle>
                <CardDescription className="text-sm text-white/50 line-clamp-1">{t.court_name}</CardDescription>
              </CardHeader>
              <CardContent className="relative z-10 pt-0">
                <div className="flex items-center gap-2 text-xs text-white/40">
                  <span className="truncate">{t.bench_name || "Principal Bench"}</span>
                  <span>•</span>
                  <span>{t.font || "Times New Roman"}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
