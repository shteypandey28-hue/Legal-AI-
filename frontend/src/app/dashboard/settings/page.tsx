"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, CreditCard, Shield, Zap, Settings, Key, 
  CheckCircle2, AlertCircle, Mail, ShieldCheck 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/lib/auth-store";
import Link from "next/link";

function EditableField({ 
  label, 
  initialValue, 
  isPhone = false 
}: { 
  label: string; 
  initialValue: string; 
  isPhone?: boolean; 
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-white/70">{label}</Label>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className="text-xs text-amber-500 hover:text-amber-400 font-medium transition-colors"
        >
          {isEditing ? "Update" : "Edit"}
        </button>
      </div>
      <div className="relative">
        <Input 
          value={value} 
          onChange={(e) => setValue(e.target.value)}
          readOnly={!isEditing} 
          className={`bg-background/50 border-white/10 h-12 ${isPhone ? 'pr-10' : ''} ${isEditing ? 'border-amber-500/50 focus:ring-amber-500/50' : ''}`} 
        />
        {isPhone && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            {value && value !== "Not provided" ? (
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-white/30" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PremiumSettingsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState("account");
  const [isCanceling, setIsCanceling] = useState(false);

  // Generate a mock renewal date
  const getNextMonthDate = () => {
    const date = new Date();
    date.setMonth(date.getMonth() + 1);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const tabs = [
    { id: "account", label: "Account", icon: User },
    { id: "billing", label: "Billing & Subscription", icon: CreditCard },
    { id: "security", label: "Security", icon: Shield },
    { id: "ai", label: "AI Configuration", icon: Zap },
  ];

  return (
    <div className="min-h-screen bg-[#050508] text-white p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-black tracking-tight mb-2">Settings</h1>
          <p className="text-muted-foreground text-lg">Manage your account preferences, billing, and security.</p>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar Tabs */}
          <div className="w-full md:w-64 shrink-0 space-y-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative ${
                    isActive 
                      ? "text-amber-400 bg-amber-500/10 font-bold" 
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="activeTabIndicator"
                      className="absolute inset-0 bg-amber-500/10 rounded-xl border border-amber-500/20"
                    />
                  )}
                  <tab.icon className={`h-5 w-5 relative z-10 ${isActive ? "text-amber-400" : "text-white/50"}`} />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              
              {/* ──────────────── ACCOUNT TAB ──────────────── */}
              {activeTab === "account" && (
                <motion.div
                  key="account"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                >
                  <div className="p-8 rounded-3xl bg-card border border-white/5 shadow-2xl relative overflow-hidden">
                    {/* Background glow */}
                    <div className="absolute -top-32 -right-32 w-64 h-64 bg-amber-500/10 blur-[100px] rounded-full pointer-events-none" />
                    
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                      <User className="text-amber-500" /> Personal Information
                    </h2>
                    
                    <div className="flex items-center gap-6 mb-8 p-4 rounded-2xl bg-background/50 border border-white/5">
                      <div className="h-16 w-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shrink-0 shadow-lg">
                        <span className="text-xl font-bold text-white">
                          {user?.full_name?.charAt(0) || "U"}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{user?.full_name || "Advocate"}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {user?.email || "user@example.com"}</span>
                          <span className="flex items-center gap-1 text-amber-500/80 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 capitalize">
                            {user?.role?.replace("_", " ") || "Lawyer"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 relative z-10">
                      <EditableField label="Full Name" initialValue={user?.full_name || ""} />
                      <EditableField label="Email Address" initialValue={user?.email || ""} />
                      <EditableField label="Phone Number" initialValue={user?.phone || "Not provided"} isPhone />
                      <EditableField label="Bar Council ID" initialValue={user?.bar_council_id || "Not provided"} />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ──────────────── BILLING TAB ──────────────── */}
              {activeTab === "billing" && (
                <motion.div
                  key="billing"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                >
                  <div className="p-8 rounded-3xl bg-gradient-to-br from-amber-500/10 via-[#0c0c14] to-background border border-amber-500/20 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 blur-[100px] rounded-full pointer-events-none" />
                    
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10 relative z-10">
                      <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                          <Zap className="h-3 w-3" /> Active Plan
                        </div>
                        <h2 className="text-4xl font-black mb-1">Professional Tier</h2>
                        <p className="text-amber-500/80 font-medium">₹2,499/mo (Up to 25 Drafts)</p>
                      </div>
                      <div className="text-left sm:text-right w-full sm:w-auto p-4 rounded-2xl bg-background/80 border border-white/5 backdrop-blur-sm">
                        <div className="text-sm text-muted-foreground mb-1 font-medium">Drafts used this month</div>
                        <div className="text-3xl font-bold text-white">12 <span className="text-lg font-normal text-white/30">/ 25</span></div>
                        <div className="w-full sm:w-40 h-2 bg-white/10 rounded-full mt-3 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 w-[48%] rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-background/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 mb-8 relative z-10 shadow-lg">
                      <h3 className="font-bold flex items-center gap-2 mb-2 text-lg">
                        <CreditCard className="h-5 w-5 text-amber-500" /> Auto-Renewal Active
                      </h3>
                      <p className="text-sm text-white/60 leading-relaxed mb-4 max-w-2xl">
                        Your subscription is currently set to auto-renew to ensure uninterrupted access. 
                        Unless canceled, your saved payment method will automatically be deducted <strong className="text-white">₹2,499 on {getNextMonthDate()}</strong>.
                      </p>
                      
                      <div className="flex items-center gap-2 text-xs text-green-400 bg-green-400/10 border border-green-400/20 px-3 py-2 rounded-lg inline-flex">
                        <CheckCircle2 className="h-4 w-4" /> Auto-deduction verified & secure
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 relative z-10">
                      <Link href="/dashboard/pricing" className="flex-1">
                        <Button className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-black font-bold h-14 rounded-xl shadow-[0_0_30px_rgba(245,158,11,0.3)] transition-all">
                          Upgrade / Downgrade Plan
                        </Button>
                      </Link>
                      <Button 
                        variant="outline" 
                        className="flex-1 h-14 rounded-xl border-red-500/20 text-red-400 hover:bg-red-500/10 hover:border-red-500/30 transition-all font-semibold bg-background/50"
                        onClick={() => setIsCanceling(!isCanceling)}
                      >
                        Cancel Subscription
                      </Button>
                    </div>

                    <AnimatePresence>
                      {isCanceling && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                          animate={{ opacity: 1, height: "auto", marginTop: 24 }}
                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 backdrop-blur-sm">
                            <div className="flex gap-4">
                              <AlertCircle className="h-6 w-6 text-red-400 shrink-0" />
                              <div>
                                <h4 className="font-bold text-red-400 mb-2">Are you sure you want to cancel?</h4>
                                <p className="text-sm text-red-400/80 mb-4 max-w-xl leading-relaxed">
                                  Canceling your subscription will revoke access to advanced templates and immediately stop auto-renewal. You will retain access to your current benefits until the end of your billing cycle on <strong>{getNextMonthDate()}</strong>.
                                </p>
                                <div className="flex gap-3">
                                  <Button variant="destructive" className="font-semibold shadow-lg shadow-red-500/20">Confirm Cancellation</Button>
                                  <Button variant="ghost" className="font-semibold text-white hover:bg-white/10" onClick={() => setIsCanceling(false)}>Keep My Plan</Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  {/* Payment Methods */}
                  <div className="p-8 rounded-3xl bg-card border border-white/5 shadow-2xl relative">
                    <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
                      <CreditCard className="text-amber-500" /> Saved Payment Methods
                    </h3>
                    <div className="flex items-center justify-between p-5 bg-background/50 rounded-2xl border border-white/5 hover:border-white/10 transition-all">
                      <div className="flex items-center gap-5">
                        <div className="h-12 w-20 bg-white/10 rounded-xl border border-white/10 flex items-center justify-center font-black text-sm tracking-widest text-white/80">
                          VISA
                        </div>
                        <div>
                          <div className="font-bold text-base tracking-wide">•••• •••• •••• 4242</div>
                          <div className="text-sm text-white/40 mt-0.5">Expires 12/28</div>
                        </div>
                      </div>
                      <Button variant="ghost" className="text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg">Edit</Button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ──────────────── SECURITY TAB ──────────────── */}
              {activeTab === "security" && (
                <motion.div
                  key="security"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                >
                  <div className="p-8 rounded-3xl bg-card border border-white/5 shadow-2xl">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                      <Shield className="text-amber-500" /> Security Settings
                    </h2>
                    
                    <div className="space-y-6">
                      <div className="flex items-start justify-between p-6 bg-background/50 rounded-2xl border border-white/5">
                        <div className="space-y-1">
                          <p className="font-bold flex items-center gap-2 text-lg">Case Isolation <ShieldCheck className="h-4 w-4 text-green-400" /></p>
                          <p className="text-sm text-white/50 max-w-md">
                            Your case files are strictly isolated. No data is used to train public AI models.
                          </p>
                        </div>
                        <div className="px-4 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-bold">
                          Enabled
                        </div>
                      </div>
                      
                      <div className="flex items-start justify-between p-6 bg-background/50 rounded-2xl border border-white/5">
                        <div className="space-y-1">
                          <p className="font-bold text-lg">Two-Factor Authentication (2FA)</p>
                          <p className="text-sm text-white/50 max-w-md">
                            Add an extra layer of security to your account.
                          </p>
                        </div>
                        <Button variant="outline" className="border-amber-500/30 text-amber-500 hover:bg-amber-500/10">Setup 2FA</Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ──────────────── AI CONFIG TAB ──────────────── */}
              {activeTab === "ai" && (
                <motion.div
                  key="ai"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                >
                  <div className="p-8 rounded-3xl bg-card border border-white/5 shadow-2xl">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                      <Zap className="text-amber-500" /> AI Configuration
                    </h2>
                    
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <Label className="text-white/70 text-base">Default AI Model</Label>
                        <div className="flex items-center gap-3 p-4 bg-background/50 border border-white/5 rounded-xl">
                          <div className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold text-sm">
                            Gemini 1.5 Pro
                          </div>
                          <span className="text-sm text-white/40">
                            Configured by your administrator
                          </span>
                        </div>
                      </div>
                      
                      <div className="rounded-2xl bg-amber-500/5 border border-amber-500/10 p-6 flex items-start gap-4">
                        <Key className="h-6 w-6 text-amber-500 shrink-0 mt-1" />
                        <div>
                          <h4 className="font-bold mb-1">API Key Management</h4>
                          <p className="text-sm text-white/60 leading-relaxed">
                            API keys are managed globally at the workspace level. If you need to use a custom LLM provider, please contact your chamber administrator to update the backend configuration.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
