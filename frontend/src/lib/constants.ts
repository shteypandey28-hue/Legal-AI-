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
  intake: "bg-blue-500/20 text-blue-400",
  document_collection: "bg-yellow-500/20 text-yellow-400",
  drafting: "bg-purple-500/20 text-purple-400",
  review: "bg-orange-500/20 text-orange-400",
  filed: "bg-green-500/20 text-green-400",
  counter_filed: "bg-cyan-500/20 text-cyan-400",
  rejoinder: "bg-teal-500/20 text-teal-400",
  arguments: "bg-indigo-500/20 text-indigo-400",
  reserved: "bg-pink-500/20 text-pink-400",
  decided: "bg-emerald-500/20 text-emerald-400",
  appeal: "bg-red-500/20 text-red-400",
  closed: "bg-zinc-500/20 text-zinc-400",
};
