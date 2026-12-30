import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { total } from "@/lib/plans";

function credentials() {
  const id = process.env.RAZORPAY_KEY_ID,
    secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !/^rzp_test_[A-Za-z0-9]+$/.test(id) || !secret?.trim()) return null;
  return { id, secret };
}
function reply(data: object, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}
export async function GET() {
  return reply({ configured: !!credentials() });
}
function matches(value: unknown, expected: string) {
  return (
    typeof value === "string" &&
    /^[a-f0-9]{64}$/.test(value) &&
    timingSafeEqual(Buffer.from(value, "hex"), Buffer.from(expected, "hex"))
  );
}
export async function POST(req: Request) {
  const keys = credentials();
  if (!keys) return reply({ error: "Test checkout is not configured." }, 503);
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return reply({ error: "Sign in again to test checkout." }, 401);
  const payload = await req.json().catch(() => null);
  if (
    !payload ||
    !["Starter", "Professional"].includes(payload.plan) ||
    !["monthly", "annual"].includes(payload.cycle) ||
    !["create", "verify"].includes(payload.action)
  )
    return reply({ error: "Choose a plan and billing cycle." }, 400);
  const { action, plan, cycle } = payload;
  const amount = total(plan, cycle) * 100;
  const sign = (value: string) => createHmac("sha256", keys.secret).update(value).digest("hex");
  const gateway = async (path: string, body?: object) => {
    const result = await fetch("https://api.razorpay.com/v1/" + path, {
      method: body ? "POST" : "GET",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
      headers: {
        Authorization: "Basic " + Buffer.from(keys.id + ":" + keys.secret).toString("base64"),
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!result.ok) throw new Error("Gateway request failed");
    return result.json();
  };
  try {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
    const me = await fetch(base + "/auth/me", {
      headers: { Authorization: auth },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!me.ok) return reply({ error: "Could not confirm your session. Sign in again." }, 401);
    const user = await me.json();
    if (!user.is_active || !Number.isInteger(user.id))
      return reply({ error: "Account unavailable." }, 403);
    // Bind this checkout to its account, amount and expiry without storing customer data at the gateway.
    const proof = (id: string, expires: number) =>
      sign(JSON.stringify(["checkout", user.id, id, plan, cycle, amount, expires]));
    if (action === "create") {
      const order = await gateway("orders", { amount, currency: "INR", receipt: randomUUID() });
      if (!/^order_[A-Za-z0-9]+$/.test(order.id) || order.amount !== amount || order.currency !== "INR")
        throw new Error("Order mismatch");
      const expires = Date.now() + 30 * 60 * 1000;
      return reply({
        key: keys.id,
        order_id: order.id,
        amount,
        expires,
        proof: proof(order.id, expires),
      });
    }
    const {
      order_id,
      expires,
      razorpay_order_id,
      razorpay_payment_id: paymentId,
      razorpay_signature,
    } = payload;
    if (
      typeof order_id !== "string" ||
      !/^order_[A-Za-z0-9]+$/.test(order_id) ||
      order_id !== razorpay_order_id ||
      !Number.isSafeInteger(expires) ||
      expires <= Date.now() ||
      !matches(payload.proof, proof(order_id, expires)) ||
      typeof paymentId !== "string" ||
      !/^pay_[A-Za-z0-9]+$/.test(paymentId) ||
      !matches(razorpay_signature, sign(order_id + "|" + paymentId))
    )
      return reply({ error: "Invalid or expired payment confirmation." }, 400);
    const payment = await gateway("payments/" + paymentId);
    if (
      payment.id !== paymentId ||
      payment.order_id !== order_id ||
      payment.amount !== amount ||
      payment.currency !== "INR" ||
      payment.status !== "captured" ||
      payment.captured !== true
    )
      return reply(
        { error: "Test payment could not be confirmed as captured. Check the Razorpay test dashboard." },
        409,
      );
    return reply({ verified: true });
  } catch {
    return reply({ error: "The checkout service is unavailable. Try again later." }, 502);
  }
}
