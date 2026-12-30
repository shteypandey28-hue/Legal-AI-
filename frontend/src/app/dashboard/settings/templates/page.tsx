"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { templatesApi } from "@/lib/api";
import { toast } from "sonner";
import { FileText, Plus, ChevronLeft, Save } from "lucide-react";
import type { CourtTemplate } from "@/types";

import { Badge } from "@/components/ui/badge";

const DEFAULT_TEMPLATES: Partial<CourtTemplate>[] = [
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
];

export default function TemplatesPage() {
  const [query, setQuery] = useState("");
  const [failed, setFailed] = useState(false),
    [saving, setSaving] = useState(false),
    [refresh, setRefresh] = useState(0);

  const [templates, setTemplates] = useState<CourtTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedTemplate, setSelectedTemplate] = useState<Partial<CourtTemplate> | null>(null);

  useEffect(() => {
    let current = true;
    templatesApi
      .list()
      .then((rows) => {
        if (current) {
          setTemplates(rows);
          setFailed(false);
        }
      })
      .catch(() => {
        if (current) setFailed(true);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [refresh]);
  const starters = templates.length === 0;
  const visible: Partial<CourtTemplate>[] = (starters ? DEFAULT_TEMPLATES : templates).filter((t) =>
    [t.name, t.bench_name, t.court_name].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const handleSave = async () => {
    if (!selectedTemplate?.name || !selectedTemplate?.court_name) {
      toast.error("Name and Court Name are required");
      return;
    }

    try {
      setSaving(true);
      if (selectedTemplate.id) {
        await templatesApi.update(selectedTemplate.id, selectedTemplate);
        toast.success("Template updated successfully");
      } else {
        await templatesApi.create(selectedTemplate);
        toast.success("Template created successfully");
      }
      setSelectedTemplate(null);
      setLoading(true);
      setRefresh((r) => r + 1);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to save template");
    } finally {
      setSaving(false);
    }
  };

  if (selectedTemplate) {
    return (
      <div className="page max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Back to templates"
            onClick={() => setSelectedTemplate(null)}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="page-title">{selectedTemplate.id ? "Edit Template" : "New Template"}</h1>
            <p className="text-muted-foreground mt-1">
              Shared with all users. Keep client details out of templates.
            </p>
          </div>
          <Button className="ml-auto" disabled={saving} onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Template
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg">Basic Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="Template-Name">Template Name</Label>
                <Input
                  id="Template-Name"
                  value={selectedTemplate.name || ""}
                  onChange={(e) => setSelectedTemplate({ ...selectedTemplate, name: e.target.value })}
                  placeholder="e.g. Custom High Court"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="Court-Name">Court Name</Label>
                <Input
                  id="Court-Name"
                  value={selectedTemplate.court_name || ""}
                  onChange={(e) =>
                    setSelectedTemplate({ ...selectedTemplate, court_name: e.target.value })
                  }
                  placeholder="e.g. High Court of Judicature"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="Bench-Name">Bench Name</Label>
                <Input
                  id="Bench-Name"
                  value={selectedTemplate.bench_name || ""}
                  onChange={(e) =>
                    setSelectedTemplate({ ...selectedTemplate, bench_name: e.target.value })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg">Formatting</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="Font">Font</Label>
                <Input
                  id="Font"
                  value={selectedTemplate.font || "Times New Roman"}
                  onChange={(e) => setSelectedTemplate({ ...selectedTemplate, font: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="Paragraph-Numbering">Paragraph Numbering</Label>
                <Input
                  id="Paragraph-Numbering"
                  value={selectedTemplate.paragraph_numbering || "1, 2, 3"}
                  onChange={(e) =>
                    setSelectedTemplate({ ...selectedTemplate, paragraph_numbering: e.target.value })
                  }
                  placeholder="e.g. 1., i., a."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="Margins">Margins</Label>
                <Input
                  id="Margins"
                  value={selectedTemplate.margins || "Normal"}
                  onChange={(e) => setSelectedTemplate({ ...selectedTemplate, margins: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border md:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Drafting Style</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="Heading-Format">Heading Format</Label>
                <Textarea
                  id="Heading-Format"
                  value={selectedTemplate.heading_format || ""}
                  onChange={(e) =>
                    setSelectedTemplate({ ...selectedTemplate, heading_format: e.target.value })
                  }
                  className="bg-transparent"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="Drafting-Conventions">Drafting Conventions</Label>
                <Textarea
                  id="Drafting-Conventions"
                  value={selectedTemplate.drafting_conventions || ""}
                  onChange={(e) =>
                    setSelectedTemplate({ ...selectedTemplate, drafting_conventions: e.target.value })
                  }
                  className="bg-transparent"
                  placeholder="e.g. Never use contractions. Always capitalize Petitioner."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="Prayer-Format">Prayer Format</Label>
                <Textarea
                  id="Prayer-Format"
                  value={selectedTemplate.prayer_format || ""}
                  onChange={(e) =>
                    setSelectedTemplate({ ...selectedTemplate, prayer_format: e.target.value })
                  }
                  className="bg-transparent min-h-[100px]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="Verification-Block">Verification Block</Label>
                <Textarea
                  id="Verification-Block"
                  value={selectedTemplate.verification_format || ""}
                  onChange={(e) =>
                    setSelectedTemplate({ ...selectedTemplate, verification_format: e.target.value })
                  }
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
    <div className="page">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Court templates</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Browse court conventions and edit shared templates.
          </p>
        </div>
        <Button onClick={() => setSelectedTemplate({})}>
          <Plus />
          New template
        </Button>
      </div>
      <Input
        aria-label="Search templates"
        className="max-w-md"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by template, court or bench"
      />
      {loading ? (
        <p role="status">Loading templates…</p>
      ) : failed ? (
        <p role="alert">
          Templates unavailable.{" "}
          <Button variant="outline" onClick={() => setRefresh((r) => r + 1)}>
            Retry
          </Button>
        </p>
      ) : (
        <>
          {starters && (
            <p className="text-sm text-muted-foreground">
              No saved templates yet. Choose a starting point below and save it as a new template.
            </p>
          )}
          {!visible.length && <p>No matching templates.</p>}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((t) => (
              <button
                key={t.id ?? t.name}
                onClick={() => setSelectedTemplate(t)}
                className="panel group flex flex-col items-start gap-3 p-5 text-left transition hover:border-ring hover:shadow-sm"
              >
                <div className="flex w-full items-center justify-between">
                  <FileText className="text-primary" strokeWidth={1.6} />
                  {(starters || t.is_default) && (
                    <Badge variant="secondary">{starters ? "Starter" : "Default"}</Badge>
                  )}
                </div>
                <h2 className="text-lg font-medium break-words group-hover:text-primary">{t.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {[t.court_name, t.bench_name].filter(Boolean).join(" · ")}
                </p>
                {t.heading_format && (
                  <div className="legal-copy mt-auto line-clamp-3 w-full rounded-lg border bg-paper p-3 text-center text-sm">
                    {t.heading_format}
                  </div>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
