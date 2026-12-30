"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, Files, Scale, BriefcaseBusiness, Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { rates, rupees, total, type Cycle } from "@/lib/plans";
import { useCheckout, CheckoutButton, CheckoutNotice } from "@/components/checkout";

const plans = [
  {
    name: "Free",
    icon: Scale,
    description: "Explore the workspace",
    limit: "2 drafts",
    features: [
      "Basic Allahabad High Court templates",
      "Standard formatting checks",
      "Community support",
    ],
  },
  {
    name: "Starter",
    icon: Files,
    description: "For a solo practice",
    limit: "8 drafts",
    features: ["UP High Court templates", "Standard formatting checks", "Email support"],
  },
  {
    name: "Professional",
    icon: BriefcaseBusiness,
    description: "For frequent drafting",
    limit: "25 drafts",
    features: [
      "Tribunal and High Court templates",
      "Citation matching and compliance checks",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    icon: Landmark,
    description: "For chambers and firms",
    limit: "Custom limits",
    features: [
      "Custom template uploads",
      "Multi-user workspaces",
      "Dedicated account manager",
      "On-premise deployment",
    ],
  },
] as const;
export default function PricingPage() {
  const [cycle, setCycle] = useState<Cycle>("monthly");
  const checkout = useCheckout();
  return (
    <div className="page">
      <Link
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
        href="/dashboard/settings#billing"
      >
        <ChevronLeft size={16} />
        Billing &amp; plans
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Compare plans</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Indicative plan allowances and features. Prices in Indian rupees.
          </p>
        </div>
        <div className="inline-flex rounded-xl border bg-card p-1">
          {(["monthly", "annual"] as const).map((c) => (
            <Button
              key={c}
              disabled={!!checkout.busy}
              variant={cycle === c ? "secondary" : "ghost"}
              aria-pressed={cycle === c}
              onClick={() => setCycle(c)}
            >
              {c === "monthly" ? "Monthly" : "Annual"}
              {c === "annual" && <span className="text-xs text-success">Save ~20%</span>}
            </Button>
          ))}
        </div>
      </div>
      {checkout.confirmation && (
        <p className="rounded-xl bg-success/10 p-4 text-success" role="status">
          {checkout.confirmation}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2 min-[1380px]:grid-cols-4">
        {plans.map(({ name, description, limit, features, icon: Icon }) => {
          const plan = name === "Starter" || name === "Professional" ? name : null;
          return (
            <section
              key={name}
              className={
                "panel flex flex-col gap-5 p-5 " +
                (name === "Professional" ? "border-primary ring-1 ring-primary" : "")
              }
            >
              <div>
                <Icon size={22} className="mb-4 text-primary" />
                <h2 className="text-xl font-semibold">{name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
              </div>
              <div className="min-h-24">
                <p className="text-3xl font-semibold tracking-tight">
                  {plan ? rupees(rates[plan][cycle]) : name === "Free" ? "₹0" : "Custom"}
                  {plan && (
                    <span className="text-sm font-normal tracking-normal text-muted-foreground">
                      {" "}
                      / month
                    </span>
                  )}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {plan
                    ? cycle === "annual"
                      ? rupees(total(plan, cycle)) + " billed yearly"
                      : "Billed monthly"
                    : name === "Free"
                      ? "No payment required"
                      : "Pricing by agreement"}
                </p>
                {plan && cycle === "annual" && (
                  <p className="mt-1 text-sm font-medium text-success">
                    Save {rupees(rates[plan].monthly * 12 - total(plan, cycle))} a year
                  </p>
                )}
              </div>
              <div className="flex-1 border-t pt-5">
                <p className="mb-4 text-sm font-semibold">
                  {limit}
                  {plan || name === "Free" ? " per month" : ""}
                </p>
                <ul className="space-y-3">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check size={16} className="mt-0.5 shrink-0 text-success" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              {plan && <CheckoutButton checkout={checkout} plan={plan} cycle={cycle} />}
            </section>
          );
        })}
      </div>
      <CheckoutNotice state={checkout.state} />
      <p className="text-sm text-muted-foreground">
        Annual pricing covers twelve months in one payment. Test payments do not renew or change access.
        Live subscriptions and enterprise orders are unavailable.
      </p>
    </div>
  );
}
