"use client";

import { AuthLayout } from "@/components/identity";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/password-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Loader2, Mail, Smartphone, ArrowRight } from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";
import { toast } from "sonner";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";

export default function LoginPage() {
  const googleId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const [error, setError] = useState("");
  const router = useRouter();
  const { login, googleLogin, verifyOTP } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("email");

  // Email state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Mobile state
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      toast.success("Welcome back to LexDraft AI");
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async () => {
    if (!phone || phone.length < 10) {
      toast.error("Please enter a valid mobile number");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { authApi } = await import("@/lib/api");
      const response = await authApi.sendOTP(phone);
      setOtpSent(true);

      // For MVP: Auto-fill the mock OTP returned by the backend
      if (response.mock_otp) {
        setOtp(response.mock_otp);
        toast.info("Development mode. The test code was filled in automatically.");
      } else {
        toast.success("OTP sent! Please check your mobile");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await verifyOTP(phone, otp);
      toast.success("Welcome to LexDraft AI");
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: { credential?: string }) => {
    if (!credentialResponse.credential) return;
    setError("");
    setLoading(true);
    try {
      await googleLogin(credentialResponse.credential);
      toast.success("Welcome to LexDraft AI");
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Google login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Card className="auth-card">
        <CardHeader className="gap-2">
          <p className="eyebrow mb-1 flex items-center gap-2 text-brand">
            <span className="h-px w-6 bg-brand" />
            Workspace sign-in
          </p>
          <h2 className="text-[1.85rem] font-semibold leading-tight tracking-tight">Welcome back</h2>
          <CardDescription className="text-sm">
            {activeTab === "email"
              ? "Sign in to pick up where you left off."
              : otpSent
                ? "Enter the code sent to your mobile number."
                : "Use your mobile number to receive a one-time code."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            value={activeTab}
            onValueChange={(v) => {
              setError("");
              setActiveTab(v);
            }}
            className="w-full"
          >
            <TabsList
              aria-label="Sign-in method"
              className="mb-3 grid w-full grid-cols-2 p-1 group-data-horizontal/tabs:h-11"
            >
              <TabsTrigger disabled={loading} value="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </TabsTrigger>
              <TabsTrigger disabled={loading} value="mobile" className="flex items-center gap-2">
                <Smartphone className="h-4 w-4" />
                Mobile OTP
              </TabsTrigger>
            </TabsList>

            <TabsContent value="email" className="space-y-4">
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <div className="relative">
                    <Mail
                      size={16}
                      aria-hidden
                      className="absolute top-1/2 left-3 z-10 -translate-y-1/2 text-muted-foreground pointer-events-none"
                    />
                    <Input
                      name="email"
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      className="h-11 bg-card pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link href="/forgot-password" className="text-xs text-primary hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <PasswordInput
                    name="password"
                    id="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="bg-card"
                  />
                </div>
                <Button type="submit" className="w-full h-11" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in <ArrowRight />
                    </>
                  )}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="mobile" className="space-y-4">
              <form
                onSubmit={(e) => {
                  if (otpSent) handleVerifyOTP(e);
                  else {
                    e.preventDefault();
                    handleSendOTP();
                  }
                }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="phone">Mobile number</Label>
                  <div className="flex gap-2">
                    <div className="flex items-center justify-center bg-muted px-3 rounded-md text-sm text-muted-foreground border border-input">
                      +91
                    </div>
                    <Input
                      id="phone"
                      autoComplete="tel-national"
                      inputMode="numeric"
                      type="tel"
                      placeholder="10-digit number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
                      maxLength={10}
                      required
                      disabled={otpSent || loading}
                      className="flex-1 bg-card"
                    />
                  </div>
                </div>

                {otpSent ? (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="otp">6-digit code</Label>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => {
                          setOtp("");
                          setOtpSent(false);
                          setError("");
                        }}
                        className="text-xs text-primary hover:underline"
                      >
                        Change number
                      </button>
                    </div>
                    <Input
                      id="otp"
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      type="text"
                      placeholder="••••••"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                      maxLength={6}
                      required
                      className="bg-card text-center tracking-widest text-lg"
                    />
                    <Button type="submit" className="w-full h-11" disabled={loading || otp.length < 6}>
                      {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify and sign in"}
                    </Button>
                  </div>
                ) : (
                  <Button type="submit" className="w-full h-11" disabled={loading || phone.length < 10}>
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Send code"}
                    {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
                  </Button>
                )}
              </form>
            </TabsContent>
          </Tabs>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          {googleId && (
            <>
              <div className="my-5 flex items-center gap-4 text-xs text-muted-foreground">
                <hr className="flex-1" />
                or
                <hr className="flex-1" />
              </div>
              <div className="flex justify-center">
                <GoogleOAuthProvider clientId={googleId}>
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => setError("Google sign-in failed. Try again or use email.")}
                    theme="outline"
                    size="large"
                    text="continue_with"
                    shape="rectangular"
                  />
                </GoogleOAuthProvider>
              </div>
            </>
          )}
        </CardContent>
        <p className="border-t bg-muted/40 px-4 py-4 text-center text-sm text-muted-foreground">
          New to LexDraft?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
