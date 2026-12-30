"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Monitor,
  Shield,
  UserRound,
  Sparkles,
  Check,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/lib/auth-store";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeControl } from "@/components/theme-control";
import { useCheckout, CheckoutNotice } from "@/components/checkout";
import { rates, rupees } from "@/lib/plans";
import {
  usePreference,
  sidebarModes,
  libraryModes,
  useReadingSize,
} from "@/components/reading-preference";
const sections = ["profile", "appearance", "security", "ai", "billing"];
const tabs = [
  ["Profile", UserRound],
  ["Appearance", Monitor],
  ["Security", Shield],
  ["AI configuration", Sparkles],
  ["Billing & plans", CreditCard],
] as const;
function Profile() {
  const { user, onboard } = useAuthStore();
  const [name, setName] = useState(user?.full_name ?? "");
  const [courts, setCourts] = useState(user?.preferred_courts ?? "");
  const [practice, setPractice] = useState(user?.practice_areas ?? "");
  const [busy, setBusy] = useState(false);
  if (!user) return null;
  const changed =
    name.trim() !== user.full_name ||
    courts !== (user.preferred_courts ?? "") ||
    practice !== (user.practice_areas ?? "");
  return (
    <>
      <div className="flex min-w-0 items-center gap-4">
        <div className="grid size-14 shrink-0 place-items-center rounded-full bg-accent text-xl text-accent-foreground">
          {user.full_name
            .split(" ")
            .map((x) => x[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </div>
        <div className="min-w-0">
          <h3 className="break-words text-lg font-medium">{user.full_name}</h3>
          <p className="text-sm capitalize text-muted-foreground">
            {user.role.replaceAll("_", " ")}
            {user.firm_name && " · " + user.firm_name}
          </p>
        </div>
      </div>
      <dl className="grid gap-4 border-y py-5 text-sm sm:grid-cols-2">
        {[
          ["Email address", user.email],
          ["Phone", user.phone],
          ["Bar Council ID", user.bar_council_id],
          [
            "Member since",
            user.created_at &&
              new Date(user.created_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              }),
          ],
        ].map(([label, v]) => (
          <div key={label}>
            <dt className="mb-1 text-xs text-muted-foreground">{label}</dt>
            <dd className="break-words">{v || "Not provided"}</dd>
          </div>
        ))}
      </dl>
      <form
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!changed || busy || name.trim().length < 2) return;
          setBusy(true);
          try {
            await onboard({
              full_name: name.trim(),
              role: user.role,
              preferred_courts: courts || undefined,
              practice_areas: practice || undefined,
            });
            toast.success("Profile saved");
          } catch {
            toast.error("Could not save your profile. Try again.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label className="block text-sm font-medium">
          Full name
          <Input
            className="mt-2"
            required
            minLength={2}
            maxLength={255}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="block text-sm font-medium">
          Preferred courts
          <Input className="mt-2" value={courts} onChange={(e) => setCourts(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Practice areas
          <Input className="mt-2" value={practice} onChange={(e) => setPractice(e.target.value)} />
        </label>
        <Button disabled={busy || !changed || name.trim().length < 2} type="submit">
          {busy ? <Loader2 className="animate-spin" /> : <Check />}Save changes
        </Button>
      </form>
    </>
  );
}
export default function PremiumSettingsPage() {
  const [tab, setTab] = useState(0);
  const [sidebar, saveSidebar] = usePreference("sidebar", sidebarModes);
  const [panel, savePanel] = usePreference("source-panel", libraryModes);
  function changeTab(i: number) {
    setTab(i);
    history.replaceState(null, "", "#" + sections[i]);
  }
  useEffect(() => {
    const navigate = () =>
      setTab(
        Math.max(
          0,
          sections.indexOf(location.hash.slice(1)),
        ),
      );
    navigate();
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  const { size, setSize } = useReadingSize();
  return (
    <div className="page max-w-6xl">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your profile and workspace preferences</p>
      </div>
      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[205px_minmax(0,1fr)] lg:gap-8">
        <select
          aria-label="Settings section"
          className="h-11 w-full rounded-lg border bg-card px-3 md:hidden"
          value={tab}
          onChange={(event) => changeTab(Number(event.target.value))}
        >
          {tabs.map(([name], i) => (
            <option key={name} value={i}>{name}</option>
          ))}
        </select>
        <nav aria-label="Settings sections" className="hidden flex-col gap-1 p-1 md:flex">
          {tabs.map(([name, Icon], i) => (
            <button
              key={name}
              aria-pressed={tab === i}
              onClick={() => changeTab(i)}
              className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium whitespace-nowrap text-muted-foreground hover:bg-muted aria-pressed:bg-accent aria-pressed:text-accent-foreground"
            >
              <Icon size={17} />
              {name}
            </button>
          ))}
        </nav>
        <section className="panel space-y-6 p-4 [overflow-wrap:anywhere] text-sm leading-relaxed sm:p-8">
          <h2 className="text-xl font-semibold">{tabs[tab][0]}</h2>
          <div hidden={tab !== 0} className="space-y-6">
            <Profile />
          </div>
          {tab === 1 && (
            <>
              <p className="text-muted-foreground">
                Choose a theme for this browser. System follows your device.
              </p>
              <ThemeControl expanded />
              <hr />
              <h3 className="font-medium">Desktop sidebar</h3>
              <div className="flex flex-wrap gap-2">
                {sidebarModes.map((m) => (
                  <Button
                    key={m}
                    variant={sidebar === m ? "default" : "outline"}
                    aria-pressed={sidebar === m}
                    onClick={() => saveSidebar(m)}
                  >
                    {m}
                  </Button>
                ))}
              </div>
              <p className="text-muted-foreground">
                Automatic gives you more room when you open a case.
              </p>
              <hr />
              <h3 className="font-medium">Reading size</h3>
              <div className="flex flex-wrap gap-2">
                {[16, 18, 20, 22].map((n) => (
                  <Button
                    variant={size === n ? "default" : "outline"}
                    key={n}
                    aria-pressed={size === n}
                    onClick={() => setSize(n)}
                  >
                    {n} px
                  </Button>
                ))}
              </div>
              <p className="legal-copy rounded-lg border bg-paper p-5" style={{ fontSize: size }}>
                This is how source text and drafts appear in your workspace.
              </p>
              <p className="text-muted-foreground">
                Saved for this account on this device. Exported documents keep their own formatting.
              </p>
            </>
          )}
          {tab === 2 && (
            <>
              <h3 className="font-medium">Password recovery</h3>
              <p>Use the verification code sent to your registered email to set a new password.</p>
              <Link href="/forgot-password" className={buttonVariants({ variant: "outline" })}>
                Reset password <ArrowUpRight />
              </Link>
              <hr />
              <p className="text-muted-foreground">
                On shared devices, sign out from the sidebar when you finish. Two-factor setup is
                unavailable in this version.
              </p>
            </>
          )}
          {tab === 3 && (
            <>
              <h3 className="font-medium">Open library sources with</h3>
              <div className="flex flex-wrap gap-2">
                {libraryModes.map((m) => (
                  <Button
                    key={m}
                    variant={panel === m ? "default" : "outline"}
                    aria-pressed={panel === m}
                    onClick={() => savePanel(m)}
                  >
                    {m}
                  </Button>
                ))}
              </div>
              <p className="text-muted-foreground">
                Saved on this device. Opening Research never sends a question automatically.
              </p>
              <hr />
              <h3 className="font-medium">Gemini integration</h3>
              <p>
                The model and API credentials are managed on the server. Your case workspace uses case
                details and extracted document text for AI requests.
              </p>
              <p className="rounded-lg bg-accent p-4 text-accent-foreground">
                Review all generated facts, authorities and citations before using them in a filing.
              </p>
            </>
          )}
          {tab === 4 && (
            <>
              <p className="text-muted-foreground">
                Explore the proposed plans and try checkout without changing your account.
              </p>
              <dl className="divide-y border-y">
                {(["Starter", "Professional"] as const).map((p) => (
                  <div key={p} className="flex flex-wrap justify-between gap-2 py-4">
                    <dt className="font-medium">{p}</dt>
                    <dd>{rupees(rates[p].monthly)} / month</dd>
                  </div>
                ))}
              </dl>
              <BillingStatus />
              <Link href="/dashboard/pricing" className={buttonVariants()}>
                Compare plans <ArrowUpRight />
              </Link>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function BillingStatus() {
  const { state } = useCheckout();
  return <CheckoutNotice state={state} />;
}
