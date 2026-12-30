"use client";

import { AuthLayout } from "@/components/identity";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/password-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";
import { USER_ROLES } from "@/lib/constants";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  const register = useAuthStore((s) => s.register);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    role: "advocate",
    bar_council_id: "",
    phone: "",
    firm_name: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    try {
      await register(form);
      toast.success("Account created successfully!");
      router.push("/dashboard");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const updateForm = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <AuthLayout>
      <Card className="auth-card">
        <CardHeader className="gap-2">
          <p className="eyebrow mb-1 flex items-center gap-2 text-brand">
            <span className="h-px w-6 bg-brand" />
            New workspace
          </p>
          <h2 className="text-[1.85rem] font-semibold leading-tight tracking-tight">
            Create your account
          </h2>
          <CardDescription>Set up your profile for research and drafting.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full name</Label>
              <Input
                id="full_name"
                placeholder="Your full name"
                autoComplete="name"
                minLength={2}
                value={form.full_name}
                onChange={(e) => updateForm("full_name", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                autoComplete="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => updateForm("email", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                autoComplete="new-password"
                maxLength={128}
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={(e) => updateForm("password", e.target.value)}
                required
                minLength={8}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select value={form.role} onValueChange={(v) => updateForm("role", v || "")}>
                <SelectTrigger className="w-full" id="role">
                  <SelectValue>
                    {USER_ROLES.find((r) => r.value === form.role)?.label ?? "Select role"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {USER_ROLES.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <details className="rounded-lg border bg-muted/30 p-3">
              <summary className="cursor-pointer text-sm font-medium">
                Practice details <span className="font-normal text-muted-foreground">(optional)</span>
              </summary>
              <div className="my-4 grid sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="bar_council_id">Bar Council ID</Label>
                  <Input
                    id="bar_council_id"
                    placeholder="Optional"
                    value={form.bar_council_id}
                    onChange={(e) => updateForm("bar_council_id", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="Optional"
                    value={form.phone}
                    onChange={(e) => updateForm("phone", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="firm_name">Firm or chambers</Label>
                <Input
                  id="firm_name"
                  autoComplete="organization"
                  placeholder="Optional"
                  value={form.firm_name}
                  onChange={(e) => updateForm("firm_name", e.target.value)}
                />
              </div>
            </details>
            <Button type="submit" className="w-full h-11" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create account"
              )}
            </Button>
          </form>
        </CardContent>
        <p className="border-t bg-muted/40 px-4 py-4 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
