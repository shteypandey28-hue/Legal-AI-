/**
 * LexDraft AI — Constants
 * ========================
 */

export const MATTER_TYPES = [
  { value: "suspension", label: "Suspension" },
  { value: "dismissal", label: "Dismissal" },
  { value: "promotion", label: "Promotion" },
  { value: "seniority", label: "Seniority" },
  { value: "salary", label: "Salary" },
  { value: "pension", label: "Pension" },
  { value: "transfer", label: "Transfer" },
  { value: "departmental_enquiry", label: "Departmental Enquiry" },
  { value: "show_cause_notice", label: "Show Cause Notice" },
  { value: "charge_sheet", label: "Charge Sheet" },
  { value: "reinstatement", label: "Reinstatement" },
  { value: "selection", label: "Selection" },
  { value: "compassionate_appointment", label: "Compassionate Appointment" },
] as const;

export const CASE_STAGES = [
  { value: "intake", label: "Intake" },
  { value: "document_collection", label: "Document Collection" },
  { value: "drafting", label: "Drafting" },
  { value: "review", label: "Review" },
  { value: "filed", label: "Filed" },
  { value: "counter_filed", label: "Counter Filed" },
  { value: "rejoinder", label: "Rejoinder" },
  { value: "arguments", label: "Arguments" },
  { value: "reserved", label: "Reserved" },
  { value: "decided", label: "Decided" },
  { value: "appeal", label: "Appeal" },
  { value: "closed", label: "Closed" },
] as const;

export const DOCUMENT_TYPES = [
  { value: "appointment_letter", label: "Appointment Letter" },
  { value: "service_book", label: "Service Book" },
  { value: "transfer_order", label: "Transfer Order" },
  { value: "suspension_order", label: "Suspension Order" },
  { value: "termination_order", label: "Termination Order" },
  { value: "show_cause_notice", label: "Show Cause Notice" },
  { value: "charge_sheet", label: "Charge Sheet" },
  { value: "representation", label: "Representation" },
  { value: "departmental_appeal", label: "Departmental Appeal" },
  { value: "writ_petition", label: "Writ Petition" },
  { value: "counter_affidavit", label: "Counter Affidavit" },
  { value: "rejoinder", label: "Rejoinder" },
  { value: "high_court_order", label: "High Court Order" },
  { value: "supreme_court_judgment", label: "Supreme Court Judgment" },
  { value: "government_order", label: "Government Order" },
  { value: "circular", label: "Circular" },
  { value: "service_rule", label: "Service Rule" },
  { value: "affidavit", label: "Affidavit" },
  { value: "reply", label: "Reply" },
  { value: "other", label: "Other" },
] as const;

export const DRAFT_TYPES = [
  { value: "writ_petition", label: "Writ Petition" },
  { value: "counter_affidavit", label: "Counter Affidavit" },
  { value: "rejoinder", label: "Rejoinder" },
  { value: "representation", label: "Representation" },
  { value: "legal_notice", label: "Legal Notice" },
  { value: "affidavit", label: "Affidavit" },
  { value: "synopsis", label: "Synopsis & List of Dates" },
  { value: "grounds", label: "Grounds" },
  { value: "prayer", label: "Prayer" },
] as const;

export const USER_ROLES = [
  { value: "advocate", label: "Advocate" },
  { value: "senior_advocate", label: "Senior Advocate" },
  { value: "junior_advocate", label: "Junior Advocate" },
  { value: "legal_clerk", label: "Legal Clerk" },
] as const;

export const STAGE_COLORS: Record<string, string> = {
  intake: "bg-info/10 text-info",
  document_collection: "bg-warning/10 text-warning",
  drafting: "bg-accent text-accent-foreground",
  review: "bg-warning/10 text-warning",
  filed: "bg-success/10 text-success",
  counter_filed: "bg-info/10 text-info",
  rejoinder: "bg-info/10 text-info",
  arguments: "bg-accent text-accent-foreground",
  reserved: "bg-warning/10 text-warning",
  decided: "bg-success/10 text-success",
  appeal: "bg-destructive/10 text-destructive",
  closed: "bg-muted text-muted-foreground",
};
