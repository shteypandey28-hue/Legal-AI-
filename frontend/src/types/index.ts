/**
 * LexDraft AI — TypeScript Type Definitions
 * ==========================================
 * Shared types for the entire frontend application.
 */

// ── User & Auth ─────────────────────────────────────────────

export type UserRole =
  | "advocate"
  | "senior_advocate"
  | "junior_advocate"
  | "legal_clerk"
  | "admin"
  | "legal_professional"
  | "law_student"
  | "other";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  bar_council_id?: string;
  phone?: string;
  firm_name?: string;
  is_onboarded: boolean;
  preferred_courts?: string;
  practice_areas?: string;
  is_active: boolean;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  role: UserRole;
  bar_council_id?: string;
  phone?: string;
  firm_name?: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// ── Cases ───────────────────────────────────────────────────

export type MatterType =
  | "suspension"
  | "dismissal"
  | "promotion"
  | "seniority"
  | "salary"
  | "pension"
  | "transfer"
  | "departmental_enquiry"
  | "show_cause_notice"
  | "charge_sheet"
  | "reinstatement"
  | "selection"
  | "compassionate_appointment";

export type CaseStage =
  | "intake"
  | "document_collection"
  | "drafting"
  | "review"
  | "filed"
  | "counter_filed"
  | "rejoinder"
  | "arguments"
  | "reserved"
  | "decided"
  | "appeal"
  | "closed";

export interface Case {
  id: number;
  user_id: number;
  case_number?: string;
  case_title: string;
  matter_type: MatterType;
  current_stage: CaseStage;
  client_name: string;
  petitioner?: string;
  respondent?: string;
  opposite_party?: string;
  department?: string;
  designation?: string;
  employee_id?: string;
  father_name?: string;
  court?: string;
  bench?: string;
  judge?: string;
  advocate?: string;
  senior_advocate?: string;
  timeline_json?: TimelineEvent[];
  summary_json?: CaseSummary;
  extracted_info?: Record<string, unknown>;
  notes?: string;
  priority: string;
  created_at: string;
  updated_at: string;
}

export interface CaseCreate {
  case_title: string;
  matter_type: MatterType;
  client_name: string;
  case_number?: string;
  current_stage?: CaseStage;
  petitioner?: string;
  respondent?: string;
  opposite_party?: string;
  department?: string;
  designation?: string;
  employee_id?: string;
  father_name?: string;
  court?: string;
  bench?: string;
  judge?: string;
  advocate?: string;
  senior_advocate?: string;
  notes?: string;
  priority?: string;
  template_id?: number;
}

export interface CaseListResponse {
  cases: Case[];
  total: number;
  page: number;
  page_size: number;
}

export interface CaseStats {
  total_cases: number;
  active_cases: number;
  drafting: number;
  filed: number;
  decided: number;
  by_matter_type: Record<string, number>;
}

// ── Documents ───────────────────────────────────────────────

export type DocumentType =
  | "appointment_letter"
  | "service_book"
  | "transfer_order"
  | "suspension_order"
  | "termination_order"
  | "show_cause_notice"
  | "charge_sheet"
  | "representation"
  | "departmental_appeal"
  | "writ_petition"
  | "counter_affidavit"
  | "rejoinder"
  | "high_court_order"
  | "supreme_court_judgment"
  | "government_order"
  | "circular"
  | "service_rule"
  | "affidavit"
  | "reply"
  | "other";

export interface Document {
  id: number;
  case_id: number;
  filename: string;
  original_filename: string;
  file_type: string;
  file_size?: number;
  document_type: DocumentType;
  language_detected?: string;
  extracted_text?: string;
  page_count?: number;
  ocr_status: string;
  extracted_metadata?: Record<string, unknown>;
  uploaded_at: string;
}

export interface DraftVersion {
  id: number;
  case_id: number;
  document_type: string;
  title: string;
  content: string;
  version_number: number;
  change_description?: string;
  ai_generated: string;
  created_at: string;
}

// ── AI ──────────────────────────────────────────────────────

export interface DraftRequest {
  case_id: number;
  document_type: string;
  instructions: string;
  use_flash?: boolean;
}

export interface DraftResponse {
  content: string;
  document_type: string;
  model_used: string;
}

export interface CourtObjectionRequest {
  case_id: number;
  objection_text: string;
  current_petition: string;
  instructions?: string;
}

export interface ObjectionAnalysis {
  objection_point: string;
  affected_paragraphs: number[];
  explanation: string;
  suggested_modification: string;
  original_text: string;
  revised_text: string;
}

export interface CourtObjectionResponse {
  objections_analysis: ObjectionAnalysis[];
  summary: string;
  additional_paragraphs_needed: string[];
  documents_to_annex: string[];
  raw_response?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

export interface ChatRequest {
  case_id: number;
  message: string;
  conversation_history: ChatMessage[];
}

export interface ChatResponse {
  response: string;
  suggested_questions: string[];
}

export interface CaseSummary {
  facts: string[];
  issues: string[];
  grounds: string[];
  arguments: string[];
  weaknesses: string[];
  strengths: string[];
  missing_documents: string[];
  relevant_articles: string[];
  relevant_rules: string[];
  relevant_judgments: string[];
  timeline: TimelineEvent[];
  recommended_relief: string;
}

export interface TimelineEvent {
  date: string;
  event: string;
}

// ── Export ───────────────────────────────────────────────────

export interface ExportRequest {
  content: string;
  title: string;
  document_type?: string;
  format: "docx" | "pdf";
  case_number?: string;
  court?: string;
  advocate?: string;
}

export interface ExportResponse {
  filename: string;
  file_path: string;
  format: string;
  size_bytes: number;
}

// ── Templates ───────────────────────────────────────────────

export interface CourtTemplate {
  id: number;
  name: string;
  court_name: string;
  bench_name?: string;
  is_default: boolean;
  heading_format?: string;
  case_title_format?: string;
  party_layout?: string;
  doc_title_format?: string;
  introductory_affidavit?: string;
  paragraph_numbering?: string;
  drafting_conventions?: string;
  prayer_format?: string;
  verification_format?: string;
  signature_block?: string;
  font?: string;
  margins?: string;
  page_size?: string;
  line_spacing?: string;
  citation_style?: string;
  footer_header?: string;
  created_at: string;
  updated_at: string;
}

// ── Rejoinder ───────────────────────────────────────────────

export interface RejoinderRequest {
  case_id: number;
  writ_petition_doc_id?: number;
  counter_affidavit_doc_id: number;
  instructions?: string;
}

export interface RejoinderParagraph {
  original_para: string;
  reply_para: string;
}

export interface RejoinderResponse {
  rejoinder_paragraphs: RejoinderParagraph[];
  summary: string;
  raw_response?: string;
}
