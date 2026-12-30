"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ArrowRight, CheckCircle2, User, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthStore } from "@/lib/auth-store";
import { toast } from "sonner";
import { Brand } from "@/components/identity";

export default function OnboardingPage() {
  const router = useRouter();
  const { user, onboard, isOnboarded, isAuthenticated, isLoading } = useAuthStore();

  const [step, setStep] = useState<number>(0); // 0: Welcome, 1: Name, 2: Role, 3: Courts, 4: Practice Areas, 5: Ready
  const [name, setFullName] = useState<string>();
  const fullName = name ?? user?.full_name ?? "";
  const [role, setRole] = useState("advocate");
  const [selectedCourts, setSelectedCourts] = useState<string[]>([]);
  const [practiceArea, setPracticeArea] = useState("Service Matters");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already onboarded or not authenticated
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push("/login");
      } else if (isOnboarded) {
        router.push("/dashboard");
      }
    }
  }, [isLoading, isAuthenticated, isOnboarded, router]);

  useEffect(() => {
    if (isLoading) void useAuthStore.getState().loadUser();
  }, [isLoading]);
  const toggleCourt = (court: string) => {
    if (selectedCourts.includes(court)) {
      setSelectedCourts(selectedCourts.filter((c) => c !== court));
    } else {
      setSelectedCourts([...selectedCourts, court]);
    }
  };

  const handleNext = () => {
    if (step === 1 && !fullName.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    if (step === 3 && selectedCourts.length === 0) {
      toast.error("Please select at least one court.");
      return;
    }
    setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleOnboardingComplete = async () => {
    setIsSubmitting(true);
    try {
      await onboard({
        full_name: fullName,
        role,
        preferred_courts: selectedCourts.join(", "),
        practice_areas: practiceArea,
      });
      toast.success("Workspace is ready!");
      router.push("/dashboard");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to complete onboarding.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || (isAuthenticated && isOnboarded)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const roles = [
    { value: "advocate", label: "Advocate" },
    { value: "senior_advocate", label: "Senior Advocate" },
    { value: "junior_advocate", label: "Junior Advocate" },
    { value: "legal_professional", label: "Legal Professional" },
    { value: "law_student", label: "Law Student" },
    { value: "other", label: "Other" },
  ];

  const courts = [
    "Allahabad High Court",
    "Lucknow Bench",
    "Supreme Court of India",
    "U.P. State Public Services Tribunal",
    "Central Administrative Tribunal",
    "Other",
  ];

  const matters = [
    "Service Matters",
    "Constitutional Matters",
    "Civil Matters",
    "Criminal Matters",
    "Corporate / Commercial",
    "Other",
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 pb-20 text-foreground">
      {/* Visual background elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />

      <div className="w-full max-w-xl relative z-10">
        {/* Onboarding Dialog Container */}
        <Card className="border bg-card shadow-sm rounded-2xl overflow-hidden">
          <CardContent className="p-8 md:p-10">
            <AnimatePresence mode="wait">
              {/* STEP 0: Welcome Screen */}
              {step === 0 && (
                <motion.div
                  key="welcome"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-8 flex flex-col items-center text-center"
                >
                  <Brand />

                  <div className="space-y-3">
                    <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                      Welcome to LexDraft AI
                    </h1>
                    <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                      Let&apos;s get your workspace ready.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-background border border-border max-w-md w-full text-left flex gap-3 items-start">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                      <span className="text-xs">⚖️</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      &ldquo;Hi! Before you get started, let&apos;s set up your workspace.&rdquo;
                    </p>
                  </div>

                  <Button onClick={() => setStep(1)} className="w-full h-12 ">
                    Get Started <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </motion.div>
              )}

              {/* STEP 1: Name Input */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>STEP 1 OF 4</span>
                    <span>NAME Setup</span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-foreground">What should we call you?</h2>
                    <p className="text-muted-foreground text-xs">
                      Enter your professional name to personalize your workspace.
                    </p>
                  </div>

                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      autoFocus
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="pl-10 h-12 bg-background border-border text-foreground rounded-xl focus:border-primary/50 focus:ring-1 focus:ring-primary/50"
                      placeholder="e.g. Adv. Rajesh Kumar"
                    />
                  </div>

                  <Button
                    onClick={handleNext}
                    disabled={!fullName.trim()}
                    className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold rounded-xl transition-colors"
                  >
                    Continue
                  </Button>
                </motion.div>
              )}

              {/* STEP 2: Work Role */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>STEP 2 OF 4</span>
                    <span>Role Selection</span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-foreground">What best describes your work?</h2>
                    <p className="text-muted-foreground text-xs">
                      Select your professional classification.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {roles.map((r) => (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setRole(r.value)}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                          role === r.value
                            ? "bg-primary/10 border-primary text-primary font-semibold"
                            : "bg-background border-border hover:border-border text-muted-foreground"
                        }`}
                      >
                        <span className="text-xs">{r.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="ghost"
                      onClick={handleBack}
                      className="flex-1 h-12 border border-border text-foreground hover:bg-muted rounded-xl"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={handleNext}
                      className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold rounded-xl"
                    >
                      Continue
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: Preferred Courts */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>STEP 3 OF 4</span>
                    <span>Courts Selection</span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-foreground">
                      Which courts do you usually work with?
                    </h2>
                    <p className="text-muted-foreground text-xs">
                      Select one or more courts you practice in.
                    </p>
                  </div>

                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {courts.map((court) => {
                      const isSelected = selectedCourts.includes(court);
                      return (
                        <button
                          key={court}
                          type="button"
                          onClick={() => toggleCourt(court)}
                          className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                            isSelected
                              ? "bg-primary/10 border-primary text-primary font-semibold"
                              : "bg-background border-border hover:border-border text-muted-foreground"
                          }`}
                        >
                          <span className="text-xs">{court}</span>
                          <div
                            className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border"
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="ghost"
                      onClick={handleBack}
                      className="flex-1 h-12 border border-border text-foreground hover:bg-muted rounded-xl"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={handleNext}
                      disabled={selectedCourts.length === 0}
                      className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold rounded-xl"
                    >
                      Continue
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* STEP 4: Matter Type */}
              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>STEP 4 OF 4</span>
                    <span>Matters Selection</span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-foreground">
                      What type of matters do you usually handle?
                    </h2>
                    <p className="text-muted-foreground text-xs">
                      Select your primary legal practice domain.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {matters.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPracticeArea(m)}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                          practiceArea === m
                            ? "bg-primary/10 border-primary text-primary font-semibold"
                            : "bg-background border-border hover:border-border text-muted-foreground"
                        }`}
                      >
                        <span className="text-xs">{m}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="ghost"
                      onClick={handleBack}
                      className="flex-1 h-12 border border-border text-foreground hover:bg-muted rounded-xl"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={handleNext}
                      className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold rounded-xl"
                    >
                      Continue
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* STEP 5: Ready / Completed */}
              {step === 5 && (
                <motion.div
                  key="completed"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-8 flex flex-col items-center text-center"
                >
                  <div className="h-16 w-16 bg-primary/10 border border-primary/30 rounded-full flex items-center justify-center text-primary shadow-[0_0_20px_rgba(217,160,91,0.1)]">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-foreground">You&apos;re all set.</h2>
                    <p className="text-muted-foreground text-sm">Your workspace is ready.</p>
                  </div>

                  <div className="w-full p-4 rounded-xl bg-background border border-border text-left space-y-1.5">
                    <p className="text-xs text-muted-foreground uppercase font-semibold">
                      Workspace Configuration
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-foreground">Name:</strong> {fullName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-foreground">Role:</strong>{" "}
                      {role.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-foreground">Matters:</strong> {practiceArea}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      <strong className="text-foreground">Courts:</strong> {selectedCourts.join(", ")}
                    </p>
                  </div>

                  <Button
                    onClick={handleOnboardingComplete}
                    disabled={isSubmitting}
                    className="w-full h-12 "
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Preparing Workspace...
                      </>
                    ) : (
                      <>
                        Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
