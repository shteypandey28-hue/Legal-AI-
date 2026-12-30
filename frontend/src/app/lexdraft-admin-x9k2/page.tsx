"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  FileText,
  FolderOpen,
  TrendingUp,
  Shield,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Search,
  Activity,
  Scale,
  Sparkles,
  CheckCircle2,
  LayoutDashboard,
  DollarSign,
  Terminal,
  Ban,
  Zap,
  Trophy,
  Medal,
  Award,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

interface AdminUser {
  id: number;
  email: string;
  full_name: string;
  role: string;
  phone: string | null;
  bar_council_id: string | null;
  firm_name: string | null;
  is_onboarded: boolean;
  is_active: boolean;
  practice_areas: string | null;
  preferred_courts: string | null;
  created_at: string | null;
  updated_at: string | null;
  total_cases: number;
  total_drafts: number;
  total_documents: number;
  matter_types_used: string[];
  stages_breakdown: Record<string, number>;
  plan: string;
  draft_limit: number;
  drafts_used: number;
  api_calls_used: number;
  cost_incurred: number;
}

interface RecentError {
  id: number;
  timestamp: string;
  type: string;
  message: string;
  severity: "low" | "medium" | "high";
}

interface DashboardData {
  platform_stats: {
    total_users: number;
    total_cases: number;
    total_documents: number;
    total_drafts: number;
    active_users: number;
    onboarded_users: number;
    api_limit: number;
    api_calls_used: number;
    api_calls_left: number;
    total_cost_incurred: number;
  };
  role_distribution: Record<string, number>;
  matter_type_distribution: Record<string, number>;
  users: AdminUser[];
  recent_errors: RecentError[];
}

export default function AdminPanelPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [secretKey, setSecretKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedUser, setExpandedUser] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "financials" | "logs">("overview");
  const fetchDashboardData = async (key: string) => {
    const res = await fetch(`${API_BASE}/admin/dashboard`, {
      headers: { "x-admin-key": key },
    });
    if (!res.ok) throw new Error("Invalid admin key");
    const dashData = await res.json();
    setData(dashData);
  };

  const handleLogin = async () => {
    if (!secretKey.trim()) {
      setError("Please enter the admin secret key");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await fetchDashboardData(secretKey);
      setIsAuthenticated(true);
    } catch {
      setError("Access denied. Invalid admin secret key.");
    } finally {
      setLoading(false);
    }
  };

  const handleUserAction = async (userId: number, action: string) => {
    try {
      const res = await fetch(`${API_BASE}/admin/users/${userId}/action`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": secretKey,
        },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error("Action failed");
      toast.success(`User successfully ${action}ed`);
      // Refresh data
      await fetchDashboardData(secretKey);
    } catch {
      toast.error("Failed to perform action");
    }
  };

  const filteredUsers = data?.users.filter(
    (u) =>
      u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.role.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const topPowerUsers = data?.users
    ? [...data.users].sort((a, b) => b.api_calls_used - a.api_calls_used).slice(0, 3)
    : [];

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ── Login Gate ────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-accent flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
              <Shield className="h-8 w-8 text-foreground" />
            </div>
            <h1 className="text-3xl font-semibold text-foreground tracking-tight">Admin Panel</h1>
            <p className="text-muted-foreground text-sm mt-2">LexDraft AI — Restricted Access</p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Admin Secret Key
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  aria-label="Admin secret key"
                  type={showKey ? "text" : "password"}
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  placeholder="Enter admin secret..."
                  className="w-full h-12 pl-10 pr-12 bg-muted border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-red-500/50 transition-colors"
                />
                <button
                  aria-label="Toggle key visibility"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-foreground transition-colors"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-destructive text-xs font-medium bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-lg"
              >
                {error}
              </motion.p>
            )}

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full h-12 bg-primary hover:opacity-90 disabled:opacity-50 text-primary-foreground font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(239,68,68,0.2)]"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-border border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Access Dashboard
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const stats = data!.platform_stats;

  // SUBSCRIPTION PRICE FOR PROJECTIONS
  const SUB_PRICE = 49;
  const estimatedRevenue = stats.total_users * SUB_PRICE;
  const estimatedProfit = estimatedRevenue - stats.total_cost_incurred;
  const profitMargin =
    estimatedRevenue > 0 ? ((estimatedProfit / estimatedRevenue) * 100).toFixed(1) : "0";

  return (
    <div className="min-h-screen bg-background text-foreground lg:flex">
      {/* ── Sidebar ──────────────────────────────────────────── */}
      <aside className="lg:w-60 border-r border-border bg-sidebar flex flex-col lg:fixed lg:h-full z-40">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-accent flex items-center justify-center shadow-lg ">
              <Shield className="h-4 w-4 text-foreground" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight">LexDraft Admin</h1>
            </div>
          </div>
        </div>

        <nav className="flex flex-1 overflow-auto px-4 lg:flex-col">
          {[
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "users", label: "Users & Actions", icon: Users },
            { id: "financials", label: "Financials", icon: TrendingUp },
            { id: "logs", label: "System Logs", icon: Terminal },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`shrink-0 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <button
            onClick={() => {
              setIsAuthenticated(false);
              setSecretKey("");
              setData(null);
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-all text-xs"
          >
            <LogIn className="h-3 w-3 rotate-180" />
            Secure Logout
          </button>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────────────────────── */}
      <main className="min-w-0 flex-1 lg:ml-60 min-h-screen">
        {/* Header */}
        <header className="h-20 border-b border-border bg-card/80 backdrop-blur-xl sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">Administration</h2>
            <p className="text-xs text-muted-foreground">Usage and cost figures are estimates.</p>
          </div>
          <button
            className="rounded-lg border px-3 py-2 text-sm hover:bg-muted"
            onClick={() => fetchDashboardData(secretKey).catch(() => toast.error("Refresh failed."))}
          >
            Refresh
          </button>{" "}
        </header>

        <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8 pb-20">
          <AnimatePresence mode="wait">
            {/* ── OVERVIEW TAB ─────────────────────────────────── */}
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Platform Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-6 gap-4">
                  {[
                    { label: "Total Users", value: stats.total_users, icon: Users, color: "bg-accent" },
                    {
                      label: "Active Users",
                      value: stats.active_users,
                      icon: Activity,
                      color: "bg-accent",
                    },
                    {
                      label: "Total Cases",
                      value: stats.total_cases,
                      icon: FolderOpen,
                      color: "bg-accent",
                    },
                    {
                      label: "Total Drafts",
                      value: stats.total_drafts,
                      icon: FileText,
                      color: "bg-accent",
                    },
                    {
                      label: "Documents",
                      value: stats.total_documents,
                      icon: Scale,
                      color: "bg-accent",
                    },
                    {
                      label: "API Cost",
                      value: `$${stats.total_cost_incurred.toFixed(2)}`,
                      icon: Sparkles,
                      color: "bg-accent",
                    },
                  ].map((stat, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-card border border-border">
                      <div
                        className={`h-8 w-8 rounded-lg ${stat.color} flex items-center justify-center mb-3`}
                      >
                        <stat.icon className="h-4 w-4 text-foreground" />
                      </div>
                      <p className="text-2xl font-semibold">{stat.value}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                  {/* Power User Leaderboard */}
                  <div className="lg:col-span-2 p-6 rounded-2xl bg-accent border border-border relative overflow-hidden">
                    {/* Background Glow */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 blur-[100px] rounded-full pointer-events-none" />

                    <div className="flex items-center justify-between mb-8 relative z-10">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-accent flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                          <Trophy className="h-5 w-5 text-foreground" />
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-foreground tracking-tight">
                            Power Users
                          </h3>
                          <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">
                            Top API Consumers
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 relative z-10">
                      {topPowerUsers.map((user, idx) => (
                        <div
                          key={user.id}
                          className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                            idx === 0
                              ? "bg-accent border-amber-500/20"
                              : idx === 1
                                ? "bg-accent border-slate-300/10"
                                : "bg-accent border-amber-700/10"
                          }`}
                        >
                          <div
                            className={`h-12 w-12 shrink-0 rounded-full flex items-center justify-center text-lg shadow-lg ${
                              idx === 0
                                ? "bg-accent text-foreground "
                                : idx === 1
                                  ? "bg-accent text-foreground shadow-slate-400/20"
                                  : "bg-accent text-foreground "
                            }`}
                          >
                            {idx === 0 ? (
                              <Trophy className="h-5 w-5" />
                            ) : idx === 1 ? (
                              <Medal className="h-5 w-5" />
                            ) : (
                              <Award className="h-5 w-5" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="text-base font-bold text-foreground truncate">
                                {user.full_name}
                              </h4>
                              {idx === 0 && (
                                <span className="px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider bg-primary text-primary-foreground">
                                  #1 Overall
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground truncate mt-0.5">
                              {user.email} {user.phone ? `• ${user.phone}` : ""}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="flex items-end justify-end gap-1">
                              <p className="text-xl font-semibold text-foreground tracking-tighter">
                                {user.api_calls_used.toLocaleString()}
                              </p>
                              <Zap className="h-4 w-4 text-brand mb-1" />
                            </div>
                            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
                              Calls Made
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* API Usage Chart */}
                  <div className="p-6 rounded-2xl bg-card border border-border flex flex-col items-center justify-center">
                    <h3 className="text-sm font-bold mb-6 self-start flex items-center gap-2">
                      <Activity className="h-4 w-4 text-info" /> Platform API Usage
                    </h3>
                    <div className="relative w-40 h-40 flex-shrink-0 mb-4">
                      <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                        <path
                          className="text-border"
                          strokeWidth="3"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <motion.path
                          initial={{ strokeDasharray: "0, 100" }}
                          animate={{
                            strokeDasharray: `${(stats.api_calls_used / Math.max(stats.api_limit, 1)) * 100}, 100`,
                          }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          className="text-info"
                          strokeWidth="3"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-xl font-semibold text-foreground">
                          {Math.round((stats.api_calls_used / Math.max(stats.api_limit, 1)) * 100)}%
                        </span>
                        <span className="text-xs text-muted-foreground">Quota Used</span>
                      </div>
                    </div>
                    <div className="text-center w-full">
                      <p className="text-sm font-bold">
                        {stats.api_calls_used.toLocaleString()} / {stats.api_limit.toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Total API calls processed</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── USERS TAB ────────────────────────────────────── */}
            {activeTab === "users" && (
              <motion.div
                key="users"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="p-6 rounded-2xl bg-card border border-border">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-info" />
                      <h3 className="text-sm font-bold">Manage Users</h3>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                      <input
                        type="text"
                        aria-label="Search users"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search users..."
                        className="w-full h-9 pl-9 pr-4 bg-muted border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-blue-500/50 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="hidden lg:grid grid-cols-[2fr_1.5fr_1fr_0.8fr_0.8fr_1fr] gap-3 px-4 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider border-b border-border mb-2">
                    <span>User</span>
                    <span>Email</span>
                    <span>Role</span>
                    <span>Status</span>
                    <span>Est. plan</span>
                    <span className="text-right">Actions</span>
                  </div>

                  <div className="space-y-2">
                    {filteredUsers?.map((user) => (
                      <div
                        key={user.id}
                        className="w-full rounded-xl bg-card border border-border overflow-hidden transition-all hover:border-border"
                      >
                        {/* Main Row */}
                        <div className="w-full grid grid-cols-1 lg:grid-cols-[2fr_1.5fr_1fr_0.8fr_0.8fr_1fr] gap-3 px-4 py-3 items-center">
                          <div className="flex items-center gap-3">
                            <button
                              aria-label="Toggle user details"
                              aria-expanded={expandedUser === user.id}
                              onClick={() => setExpandedUser(expandedUser === user.id ? null : user.id)}
                            >
                              <ChevronRight
                                className={`h-4 w-4 text-muted-foreground transition-transform ${expandedUser === user.id ? "rotate-90" : ""}`}
                              />
                            </button>
                            <div
                              className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${user.is_active ? "bg-green-500/10 text-success" : "bg-accent text-accent-foreground"}`}
                            >
                              {user.full_name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-foreground">{user.full_name}</p>
                              <p className="text-xs text-muted-foreground lg:hidden">{user.email}</p>
                            </div>
                          </div>

                          <p className="hidden lg:block text-xs text-muted-foreground truncate">
                            {user.email}
                          </p>

                          <span className="hidden lg:inline-flex px-2 py-1 rounded-md bg-muted text-muted-foreground text-xs font-bold capitalize w-fit">
                            {user.role.replace("_", " ")}
                          </span>

                          <div>
                            <span
                              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-bold w-fit ${user.is_active ? "bg-green-500/10 text-success" : "bg-red-500/10 text-destructive"}`}
                            >
                              <div
                                className={`h-1.5 w-1.5 rounded-full ${user.is_active ? "bg-green-400" : "bg-red-400"}`}
                              />
                              {user.is_active ? "Active" : "Suspended"}
                            </span>
                          </div>

                          <span
                            className={`hidden lg:inline-flex px-2 py-1 rounded-md text-xs font-bold w-fit ${user.plan === "Professional" ? "bg-purple-500/10 text-primary" : "bg-zinc-800 text-muted-foreground"}`}
                          >
                            {user.plan}
                          </span>

                          {/* Quick Actions */}
                          <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                            {user.is_active ? (
                              <button
                                title="Suspend user"
                                aria-label="Suspend user"
                                onClick={() => {
                                  if (confirm("Suspend this account?"))
                                    void handleUserAction(user.id, "suspend");
                                }}
                                className="p-1.5 rounded-lg bg-accent text-accent-foreground hover:bg-red-500 hover:text-foreground transition-colors"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            ) : (
                              <button
                                title="Activate user"
                                aria-label="Activate user"
                                onClick={() => handleUserAction(user.id, "activate")}
                                className="p-1.5 rounded-lg bg-green-500/10 text-success hover:bg-green-500 hover:text-foreground transition-colors"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Expanded Details */}
                        <AnimatePresence>
                          {expandedUser === user.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="border-t border-border bg-card/50 overflow-hidden"
                            >
                              <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
                                {/* Identity & Contact */}
                                <div className="space-y-3">
                                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                    Identity & Contact
                                  </h4>
                                  <div className="space-y-1.5 text-xs text-muted-foreground">
                                    <p className="flex items-center gap-2">
                                      📞{" "}
                                      {user.phone || (
                                        <span className="text-muted-foreground italic">
                                          Not provided
                                        </span>
                                      )}
                                      {user.phone && <CheckCircle2 className="h-3 w-3 text-success" />}
                                    </p>
                                    <p>⚖️ BC ID: {user.bar_council_id || "N/A"}</p>
                                    <p>🏢 Firm: {user.firm_name || "N/A"}</p>
                                  </div>
                                </div>

                                {/* API & Costing */}
                                <div className="space-y-3">
                                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                    API & Costing
                                  </h4>
                                  <div className="space-y-1.5 text-xs text-muted-foreground">
                                    <p>
                                      ⚡ API Calls:{" "}
                                      <span className="text-brand font-bold">
                                        {user.api_calls_used.toLocaleString()}
                                      </span>
                                    </p>
                                    <p>
                                      💰 Cost:{" "}
                                      <span className="text-success font-bold">
                                        ${user.cost_incurred.toFixed(2)}
                                      </span>
                                    </p>
                                    <p>
                                      📝 Drafts: {user.total_drafts} / {user.draft_limit}
                                    </p>
                                    <p>📄 Documents: {user.total_documents}</p>
                                  </div>
                                </div>

                                {/* Usage Stats */}
                                <div className="space-y-3 md:col-span-2">
                                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                    Platform Usage Details
                                  </h4>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                      <p className="text-xs text-muted-foreground">Matter Types Used:</p>
                                      <div className="flex flex-wrap gap-1">
                                        {user.matter_types_used.length > 0 ? (
                                          user.matter_types_used.map((mt) => (
                                            <span
                                              key={mt}
                                              className="px-1.5 py-0.5 rounded bg-muted text-xs text-muted-foreground"
                                            >
                                              {mt}
                                            </span>
                                          ))
                                        ) : (
                                          <span className="text-xs text-muted-foreground">None yet</span>
                                        )}
                                      </div>
                                    </div>
                                    <div className="space-y-1 text-xs text-muted-foreground">
                                      <p>🕐 Joined: {formatDate(user.created_at)}</p>
                                      <p>🔄 Active: {formatDate(user.updated_at)}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── FINANCIALS TAB ───────────────────────────────── */}
            {activeTab === "financials" && (
              <motion.div
                key="financials"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="grid lg:grid-cols-3 gap-6">
                  {/* MRR Card */}
                  <div className="p-6 rounded-2xl bg-accent border border-green-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="h-4 w-4 text-success" />
                      <h3 className="text-sm font-bold text-success">Estimated MRR</h3>
                    </div>
                    <p className="text-4xl font-semibold text-foreground">
                      ${estimatedRevenue.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Based on {stats.total_users} users @ ${SUB_PRICE}/mo
                    </p>
                  </div>

                  {/* Profit Margin Card */}
                  <div className="p-6 rounded-2xl bg-card border border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="h-4 w-4 text-info" />
                      <h3 className="text-sm font-bold text-info">Profit Margin</h3>
                    </div>
                    <p className="text-4xl font-semibold text-foreground">{profitMargin}%</p>
                    <div className="h-1.5 w-full bg-muted rounded-full mt-4 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${profitMargin}%` }}
                        className="h-full bg-blue-500"
                      />
                    </div>
                  </div>

                  {/* API Costs Card */}
                  <div className="p-6 rounded-2xl bg-card border border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <Activity className="h-4 w-4 text-brand" />
                      <h3 className="text-sm font-bold text-brand">Total API Costs</h3>
                    </div>
                    <p className="text-4xl font-semibold text-foreground">
                      ${stats.total_cost_incurred.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {stats.api_calls_used.toLocaleString()} estimated calls
                    </p>
                  </div>
                </div>
                <div className="p-6 rounded-2xl bg-card border border-border">
                  <p className="text-sm text-muted-foreground">
                    These projections assume every user pays ${SUB_PRICE} per month. Actual payment
                    records are unavailable.
                  </p>
                </div>{" "}
              </motion.div>
            )}

            {/* ── SYSTEM LOGS TAB ──────────────────────────────── */}
            {activeTab === "logs" && (
              <motion.div
                key="logs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="panel p-6">
                  <h3 className="font-medium">System logs</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Live logs are unavailable in this version.
                  </p>
                </div>{" "}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
