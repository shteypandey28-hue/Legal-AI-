"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { type Cycle, type Plan, rupees, total } from "@/lib/plans";
import { toast } from "sonner";
import { ArrowRight, Loader2 } from "lucide-react";

type Confirmation = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};
type Order = { key: string; order_id: string; amount: number; expires: number; proof: string };
type CheckoutConstructor = new (options: {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  handler: (result: Confirmation) => void;
  modal: { ondismiss: () => void };
}) => { open: () => void };
declare global {
  interface Window {
    Razorpay?: CheckoutConstructor;
  }
}
async function script() {
  if (!window.Razorpay)
    await new Promise<void>((resolve, reject) => {
      const element = document.createElement("script");
      element.src = "https://checkout.razorpay.com/v1/checkout.js";
      element.referrerPolicy = "no-referrer";
      const timer = setTimeout(() => {
        element.remove();
        reject();
      }, 15000);
      element.onload = () => {
        clearTimeout(timer);
        resolve();
      };
      element.onerror = () => {
        clearTimeout(timer);
        element.remove();
        reject();
      };
      document.head.append(element);
    }).catch(() => {
      throw new Error("Razorpay could not load. Check your connection.");
    });
  if (!window.Razorpay) throw new Error("Checkout is unavailable.");
  return window.Razorpay;
}
async function billing<T>(data: object): Promise<T> {
  const response = await fetch("/api/billing", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + (localStorage.getItem("lexdraft_token") || ""),
    },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(25000),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Could not confirm checkout.");
  return result;
}
export function useCheckout() {
  const [state, setState] = useState<"checking" | "ready" | "offline" | "missing">("checking");
  const [busy, setBusy] = useState<Plan>();
  const [confirmation, setConfirmation] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/billing", { cache: "no-store", signal: controller.signal })
      .then((r) => r.json())
      .then((data) => setState(data.configured ? "ready" : "missing"))
      .catch(() => {
        if (!controller.signal.aborted) setState("offline");
      });
    return () => controller.abort();
  }, []);
  function fail(e: unknown) {
    toast.error(e instanceof Error ? e.message : "Could not complete test checkout.");
    setBusy(undefined);
  }
  async function start(plan: Plan, cycle: Cycle) {
    if (busy || state !== "ready") return;
    setBusy(plan);
    setConfirmation("");
    try {
      const Razorpay = await script();
      const order = await billing<Order>({ action: "create", plan, cycle });
      const { key, order_id, amount, expires, proof } = order;
      if (!key.startsWith("rzp_test_") || amount !== total(plan, cycle) * 100)
        throw new Error("Invalid test order.");
      let verifying = false;
      new Razorpay({
        key,
        order_id,
        amount,
        currency: "INR",
        name: "LexDraft AI",
        description: plan + " · " + cycle + " test payment",
        modal: {
          ondismiss: () => {
            if (!verifying) setBusy(undefined);
          },
        },
        handler: async (result) => {
          verifying = true;
          try {
            const response = await billing<{ verified: boolean }>({
              ...result,
              action: "verify",
              plan,
              cycle,
              order_id,
              expires,
              proof,
            });
            if (!response.verified) throw new Error("Could not verify payment.");
            setConfirmation(
              plan + " · " + rupees(amount / 100) + " test payment verified. Your account is unchanged.",
            );
            setBusy(undefined);
          } catch (e) {
            fail(e);
          }
        },
      }).open();
    } catch (e) {
      fail(e);
    }
  }
  return { busy, state, confirmation, start };
}
export function CheckoutNotice({ state }: { state: ReturnType<typeof useCheckout>["state"] }) {
  return (
    <div className="rounded-xl border bg-muted/50 p-4 text-sm leading-6" role="status">
      <p className="font-medium">Razorpay · Test mode</p>
      <p className="text-muted-foreground">
        {
          {
            checking: "Checking availability…",
            ready:
              "Simulate a single payment. No money moves, subscriptions start or account limits change.",
            offline: "Could not check availability. Reload to try again.",
            missing:
              "Test checkout needs a Razorpay test key pair from the workspace operator. You can still compare prices.",
          }[state]
        }
      </p>
    </div>
  );
}
export function CheckoutButton({
  checkout,
  plan,
  cycle,
}: {
  checkout: ReturnType<typeof useCheckout>;
  plan: Plan;
  cycle: Cycle;
}) {
  return (
    <Button
      disabled={!!checkout.busy || checkout.state !== "ready"}
      onClick={() => checkout.start(plan, cycle)}
      className="w-full"
    >
      {checkout.busy === plan ? (
        <>
          <Loader2 className="animate-spin" />
          Processing…
        </>
      ) : (
        <>
          Test {rupees(total(plan, cycle))} payment
          <ArrowRight />
        </>
      )}
    </Button>
  );
}
