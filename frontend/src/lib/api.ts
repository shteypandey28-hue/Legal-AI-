/**
 * LexDraft AI — API Client
 * =========================
 * Typed API client for communicating with the FastAPI backend.
 */

import type {
  TokenResponse,
  LoginRequest,
  RegisterRequest,
  User,
  Case,
  CaseCreate,
  CaseListResponse,
  CaseStats,
  Document,
  DraftVersion,
  DraftRequest,
  DraftResponse,
  CourtObjectionRequest,
  CourtObjectionResponse,
  ChatRequest,
  ChatResponse,
  CaseSummary,
  ExportRequest,
  ExportResponse,
  RejoinderRequest,
  RejoinderResponse,
} from "@/types";

export interface LibraryItem {
  id: number;
  title: string;
  category: string;
  sub_category?: string;
  authoritative_text: string;
  ai_explanation?: string;
  status: string;
  metadata_json?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface LibraryBookmark {
  id: number;
  library_item_id: number;
  created_at: string;
}

export interface LibraryNote {
  id: number;
  library_item_id: number;
  note_content: string;
  is_private: boolean;
  created_at: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

// ── Helper ──────────────────────────────────────────────────

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("lexdraft_token");
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Don't set Content-Type for FormData (browser sets it with boundary)
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (
      response.status === 401 &&
      token &&
      !endpoint.startsWith("/auth/login") &&
      typeof window !== "undefined"
    ) {
      localStorage.removeItem("lexdraft_token");
      window.location.href = "/login";
    }
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(
      Array.isArray(error.detail)
        ? error.detail.map((e: { msg: string }) => e.msg).join(". ")
        : error.detail || `HTTP ${response.status}`,
    );
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// ── Auth API ────────────────────────────────────────────────

export const authApi = {
  register: (data: RegisterRequest) =>
    request<TokenResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: LoginRequest) =>
    request<TokenResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  googleLogin: (credential: string) =>
    request<TokenResponse>("/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    }),

  sendOTP: (phone: string) =>
    request<{ message: string; mock_otp: string }>("/auth/otp/send", {
      method: "POST",
      body: JSON.stringify({ phone }),
    }),

  verifyOTP: (phone: string, otp: string) =>
    request<TokenResponse>("/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ phone, otp }),
    }),

  onboard: (data: {
    full_name: string;
    role: string;
    preferred_courts?: string;
    practice_areas?: string;
  }) =>
    request<User>("/auth/onboard", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getProfile: () => request<User>("/auth/me"),
};

// ── Cases API ───────────────────────────────────────────────

export const casesApi = {
  create: (data: CaseCreate) =>
    request<Case>("/cases", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  list: (
    params?: {
      page?: number;
      page_size?: number;
      matter_type?: string;
      stage?: string;
      search?: string;
    },
    signal?: AbortSignal,
  ) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.set(key, String(value));
        }
      });
    }
    const query = searchParams.toString();
    return request<CaseListResponse>(`/cases${query ? `?${query}` : ""}`, { signal });
  },

  get: (id: number) => request<Case>(`/cases/${id}`),

  update: (id: number, data: Partial<CaseCreate>) =>
    request<Case>(`/cases/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: number) => request<void>(`/cases/${id}`, { method: "DELETE" }),

  getStats: () => request<CaseStats>("/cases/stats"),
};

// ── Documents API ───────────────────────────────────────────

export const documentsApi = {
  upload: (caseId: number, file: File, documentType: string = "other") => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("document_type", documentType);
    return request<Document>(`/documents/upload/${caseId}`, {
      method: "POST",
      body: formData,
    });
  },

  list: (caseId: number) =>
    request<{ documents: Document[]; total: number }>(`/documents/case/${caseId}`),

  get: (docId: number) => request<Document>(`/documents/${docId}`),

  // Draft versions
  saveDraft: (
    caseId: number,
    data: {
      document_type: string;
      title: string;
      content: string;
      change_description?: string;
      ai_generated?: string;
    },
  ) =>
    request<DraftVersion>(`/documents/drafts/${caseId}`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listDrafts: (caseId: number, documentType?: string) => {
    const params = documentType ? `?document_type=${documentType}` : "";
    return request<{ versions: DraftVersion[]; total: number }>(`/documents/drafts/${caseId}${params}`);
  },

  getDraftVersion: (versionId: number) =>
    request<DraftVersion>(`/documents/drafts/version/${versionId}`),
};

// ── AI API ──────────────────────────────────────────────────

export const aiApi = {
  generateDraft: (data: DraftRequest) =>
    request<DraftResponse>("/ai/generate-draft", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  handleCourtObjection: (data: CourtObjectionRequest) =>
    request<CourtObjectionResponse>("/ai/court-objection", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  generateRejoinder: (data: RejoinderRequest) =>
    request<RejoinderResponse>("/ai/generate-rejoinder", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  chat: (data: ChatRequest) =>
    request<ChatResponse>("/ai/chat", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  summarize: (caseId: number) =>
    request<CaseSummary>("/ai/summarize", {
      method: "POST",
      body: JSON.stringify({ case_id: caseId }),
    }),

  extractCaseDetails: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request<Partial<CaseCreate>>("/ai/extract", {
      method: "POST",
      body: formData,
    });
  },

  assistantChat: (data: { message: string; conversation_history: import("@/types").ChatMessage[] }) =>
    request<{ response: string; suggested_questions: string[] }>("/ai/assistant/chat", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ── Export API ───────────────────────────────────────────────

export const exportApi = {
  export: (data: ExportRequest) =>
    request<ExportResponse>("/export", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  downloadUrl: (filename: string) => `${API_BASE}/export/download/${filename}`,

  downloadFile: async (filename: string, originalFilename: string) => {
    const token = getToken();
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE}/export/download/${filename}`, { headers });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ detail: "Download failed" }));
      throw new Error(err.detail || `HTTP ${response.status}`);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = originalFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};

// ── Templates API ───────────────────────────────────────────

import type { CourtTemplate } from "@/types";

export const templatesApi = {
  list: () => request<CourtTemplate[]>("/templates"),

  get: (id: number) => request<CourtTemplate>(`/templates/${id}`),

  create: (data: Partial<CourtTemplate>) =>
    request<CourtTemplate>("/templates", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: number, data: Partial<CourtTemplate>) =>
    request<CourtTemplate>(`/templates/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    request<void>(`/templates/${id}`, {
      method: "DELETE",
    }),
};

// ── Library API ─────────────────────────────────────────────

export const libraryApi = {
  list: (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (search) params.append("search", search);
    const qs = params.toString() ? `?${params.toString()}` : "";
    return request<LibraryItem[]>(`/library/items${qs}`);
  },

  get: (id: number) => request<LibraryItem>(`/library/items/${id}`),

  toggleBookmark: (id: number) =>
    request<LibraryBookmark>(`/library/bookmarks/${id}`, { method: "POST" }),

  getBookmarks: () => request<LibraryItem[]>("/library/bookmarks"),

  addNote: (id: number, content: string) =>
    request<LibraryNote>(`/library/notes/${id}`, {
      method: "POST",
      body: JSON.stringify({ note_content: content }),
    }),

  getNotes: (id: number) => request<LibraryNote[]>(`/library/notes/${id}`),
};
