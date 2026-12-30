"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { Loader2, Scale, Wand2, UploadCloud } from "lucide-react";
import { casesApi, aiApi, templatesApi } from "@/lib/api";
import { MATTER_TYPES, CASE_STAGES } from "@/lib/constants";
import { toast } from "sonner";
import type { MatterType, CaseStage, CourtTemplate } from "@/types";

export default function NewCasePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [form, setForm] = useState({
    case_title: "",
    matter_type: "" as MatterType | "",
    client_name: "",
    case_number: "",
    current_stage: "intake" as CaseStage,
    petitioner: "",
    respondent: "1. State of U.P. through Principal Secretary, Department of ..., Lucknow\n2. ...",
    opposite_party: "",
    department: "",
    designation: "",
    employee_id: "",
    father_name: "",
    court: "High Court of Judicature at Allahabad",
    bench: "",
    judge: "",
    advocate: "",
    senior_advocate: "",
    notes: "",
    priority: "medium",
    template_id: undefined as number | undefined,
  });

  const [templates, setTemplates] = useState<CourtTemplate[]>([]);

  // Load templates on mount
  useEffect(() => {
    templatesApi
      .list()
      .then(setTemplates)
      .catch(() => toast.error("Court templates unavailable. Enter court details manually."));
  }, []);

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAutoFill = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setExtracting(true);
    try {
      const data = await aiApi.extractCaseDetails(file);

      setForm((prev) => ({
        ...prev,
        client_name: data.client_name || prev.client_name,
        father_name: data.father_name || prev.father_name,
        department: data.department || prev.department,
        designation: data.designation || prev.designation,
        employee_id: data.employee_id || prev.employee_id,
        respondent: data.respondent || prev.respondent,
        opposite_party: data.opposite_party || prev.opposite_party,
        court: data.court || prev.court,
        matter_type: (data.matter_type as MatterType) || prev.matter_type,
      }));

      toast.success("Review the extracted details before creating the case.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to extract details from PDF");
    } finally {
      setExtracting(false);
      e.target.value = ""; // reset input
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.case_title || !form.matter_type) {
      toast.error("Please fill in all required fields (Title and Matter Type)");
      return;
    }

    // if template_id is selected, set the court field to the template's court_name automatically
    let submitCourt = form.court;
    if (form.template_id) {
      const selected = templates.find((t) => t.id === Number(form.template_id));
      if (selected) {
        submitCourt = selected.court_name;
      }
    }

    setLoading(true);
    try {
      const newCase = await casesApi.create({
        case_title: form.case_title,
        matter_type: form.matter_type as MatterType,
        client_name: form.client_name,
        case_number: form.case_number,
        current_stage: form.current_stage,
        petitioner: form.petitioner,
        respondent: form.respondent,
        opposite_party: form.opposite_party,
        department: form.department,
        designation: form.designation,
        employee_id: form.employee_id,
        father_name: form.father_name,
        court: submitCourt,
        bench: form.bench,
        judge: form.judge,
        advocate: form.advocate,
        senior_advocate: form.senior_advocate,
        notes: form.notes,
        priority: form.priority,
        template_id: form.template_id,
      });
      toast.success("Case created successfully!");
      router.push(`/dashboard/cases/${newCase.id}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create case");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="page-title">Create New Case</h1>
        <p className="text-muted-foreground mt-1">Service Matter — Government Employee, Uttar Pradesh</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Auto-Fill AI */}
        <Card className="border-primary/30 bg-primary/5 relative overflow-hidden">
          <div className="pointer-events-none absolute top-0 right-0 p-4 opacity-10">
            <Wand2 className="h-24 w-24" />
          </div>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2 text-primary">
              <Wand2 className="h-4 w-4" />
              Auto-Fill with AI
            </CardTitle>
            <CardDescription>
              Upload a previous court order, legal notice, or intake form (PDF/DOCX) and Gemini will
              automatically extract and fill the details below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Label
                className={`flex items-center gap-2 px-4 py-2 rounded-md focus-within:ring-2 bg-primary text-primary-foreground font-medium cursor-pointer hover:bg-primary/90 transition-colors ${extracting ? "opacity-70 pointer-events-none" : ""}`}
              >
                {extracting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Extracting details...
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-4 w-4" />
                    Choose PDF or Word file
                  </>
                )}
                <input
                  type="file"
                  accept=".pdf,.docx,.doc"
                  className="sr-only"
                  onChange={handleAutoFill}
                  disabled={extracting}
                />
              </Label>
            </div>
          </CardContent>
        </Card>

        {/* Case Info */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Scale className="h-4 w-4 text-primary" />
              Case Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="case_title">Case Title *</Label>
                <Input
                  id="case_title"
                  minLength={3}
                  maxLength={500}
                  placeholder="e.g., Ram Prasad vs State of U.P. — Suspension Challenge"
                  value={form.case_title}
                  onChange={(e) => update("case_title", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="matter_type">Matter Type *</Label>
                <Select value={form.matter_type} onValueChange={(v) => update("matter_type", v || "")}>
                  <SelectTrigger id="matter_type">
                    <SelectValue>
                      {MATTER_TYPES.find((t) => t.value === form.matter_type)?.label ||
                        "Select matter type"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {MATTER_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="current_stage">Current Stage</Label>
                <Select
                  value={form.current_stage}
                  onValueChange={(v) => update("current_stage", v || "")}
                >
                  <SelectTrigger id="current_stage">
                    <SelectValue>
                      {CASE_STAGES.find((t) => t.value === form.current_stage)?.label}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {CASE_STAGES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="case_number">Case Number</Label>
                <Input
                  id="case_number"
                  placeholder="Writ-A No. ___ of 2026"
                  value={form.case_number}
                  onChange={(e) => update("case_number", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={form.priority} onValueChange={(v) => update("priority", v || "")}>
                  <SelectTrigger id="priority">
                    <SelectValue className="capitalize">{form.priority}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Client / Employee Details */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg">Client / Employee Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="client_name">Client Name *</Label>
                <Input
                  id="client_name"
                  minLength={2}
                  maxLength={255}
                  placeholder="Full name of the petitioner"
                  value={form.client_name}
                  onChange={(e) => update("client_name", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="father_name">Father&apos;s Name</Label>
                <Input
                  id="father_name"
                  placeholder="S/o, D/o, W/o"
                  value={form.father_name}
                  onChange={(e) => update("father_name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Input
                  id="department"
                  placeholder="e.g., Revenue, Education, PWD"
                  value={form.department}
                  onChange={(e) => update("department", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="designation">Designation</Label>
                <Input
                  id="designation"
                  placeholder="e.g., Clerk, Lekhpal, BDO"
                  value={form.designation}
                  onChange={(e) => update("designation", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employee_id">Employee ID</Label>
                <Input
                  id="employee_id"
                  value={form.employee_id}
                  onChange={(e) => update("employee_id", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Parties */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg">Parties</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="petitioner">Petitioner</Label>
              <Textarea
                id="petitioner"
                placeholder="Full petitioner description as it appears in the cause title"
                value={form.petitioner}
                onChange={(e) => update("petitioner", e.target.value)}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="respondent">Respondent(s)</Label>
              <Textarea
                id="respondent"
                placeholder="List all respondents"
                value={form.respondent}
                onChange={(e) => update("respondent", e.target.value)}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Court & Legal Team */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg">Court & Legal Team</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="template">Court Template</Label>
                <Select
                  value={form.template_id?.toString() || "none"}
                  onValueChange={(val) =>
                    update("template_id", (val ?? "") === "none" ? "" : (val ?? ""))
                  }
                >
                  <SelectTrigger id="template">
                    <SelectValue>
                      {templates.find((t) => t.id === Number(form.template_id))?.name || "No template"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Template (Basic)</SelectItem>
                    {templates.map((t) => (
                      <SelectItem key={t.id} value={t.id.toString()}>
                        {t.name} ({t.court_name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Selecting a template fills in its court name.
                </p>
              </div>

              {!form.template_id && (
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="court">Court (Custom)</Label>
                  <Input
                    id="court"
                    value={form.court}
                    onChange={(e) => update("court", e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="bench">Bench</Label>
                <Input
                  id="bench"
                  placeholder="e.g., Lucknow Bench"
                  value={form.bench}
                  onChange={(e) => update("bench", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="judge">Judge</Label>
                <Input
                  id="judge"
                  placeholder="Hon'ble Justice ..."
                  value={form.judge}
                  onChange={(e) => update("judge", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="advocate">Advocate</Label>
                <Input
                  id="advocate"
                  value={form.advocate}
                  onChange={(e) => update("advocate", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="senior_advocate">Senior Advocate</Label>
                <Input
                  id="senior_advocate"
                  value={form.senior_advocate}
                  onChange={(e) => update("senior_advocate", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Any additional notes about the case..."
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              rows={3}
            />
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex flex-wrap justify-end gap-3 max-sm:flex-col-reverse">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading || extracting}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Case"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
