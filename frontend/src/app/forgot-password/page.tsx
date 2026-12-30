"use client";

import { AuthLayout } from "@/components/identity";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowRight, ArrowLeft, Mail, KeyRound, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp" | "password" | "success">("email");
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const response = await fetch(
        (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api") +
          "/auth/password-reset/send-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to send reset code.");
      }

      toast.success("Verification code sent to your email!");
      setStep("otp");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Failed to send reset code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) return;

    setLoading(true);
    try {
      const response = await fetch(
        (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api") +
          "/auth/password-reset/verify-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Invalid or expired code.");
      }

      toast.success("Code verified. Please choose a new password.");
      setStep("password");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Invalid or expired code.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api") + "/auth/password-reset/update",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp, new_password: newPassword }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to reset password.");
      }

      toast.success("Password updated successfully!");
      setStep("success");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Card className="w-full rounded-2xl py-7 sm:[--card-spacing:--spacing(8)]">
        <CardHeader>
          <CardTitle className="page-title tracking-tight">
            {step === "email" && "Reset Password"}
            {step === "otp" && "Verify Email"}
            {step === "password" && "New Password"}
            {step === "success" && "All Set!"}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {step === "email" && "Enter your email to receive a reset code."}
            {step === "otp" && `We sent a 6-digit code to ${email}`}
            {step === "password" && "Choose a strong password to secure your account."}
            {step === "success" && "Your password has been successfully reset."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === "email" && (
            <form
              onSubmit={handleSendOTP}
              className="space-y-4 animate-in fade-in slide-in-from-bottom-2"
            >
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="pl-9 bg-card"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full h-11" disabled={loading || !email}>
                {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Send Reset Code"}
              </Button>
              <div className="text-center mt-4">
                <Link
                  href="/login"
                  className="text-sm flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" /> Back to login
                </Link>
              </div>
            </form>
          )}

          {step === "otp" && (
            <form
              onSubmit={handleVerifyOTP}
              className="space-y-4 animate-in fade-in slide-in-from-right-4"
            >
              <div className="space-y-2">
                <Label htmlFor="otp">6-Digit Code</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="••••••"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                  maxLength={6}
                  required
                  className="bg-card text-center tracking-widest text-xl h-14"
                />
              </div>
              <Button type="submit" className="w-full h-11" disabled={loading || otp.length < 6}>
                {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Verify Code"}
              </Button>
              <div className="text-center mt-4">
                <button
                  type="button"
                  onClick={() => setStep("email")}
                  className="text-sm flex items-center justify-center text-muted-foreground hover:text-foreground w-full transition-colors"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" /> Change email
                </button>
              </div>
            </form>
          )}

          {step === "password" && (
            <form
              onSubmit={handleResetPassword}
              className="space-y-4 animate-in fade-in slide-in-from-right-4"
            >
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                    className="pl-9 bg-card"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full h-11" disabled={loading || newPassword.length < 8}>
                {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Reset Password"}
              </Button>
            </form>
          )}

          {step === "success" && (
            <div className="space-y-6 text-center animate-in zoom-in-95">
              <div className="flex justify-center">
                <CheckCircle2 className="h-16 w-16 text-green-500" />
              </div>
              <Button onClick={() => router.push("/login")} className="w-full h-11">
                Return to Login <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
