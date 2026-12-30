export const rates = {
  Starter: { monthly: 799, annual: 639 },
  Professional: { monthly: 2499, annual: 1999 },
} as const;
export type Plan = keyof typeof rates;
export type Cycle = keyof typeof rates.Starter;
export function total(plan: Plan, cycle: Cycle) {
  return rates[plan][cycle] * (cycle === "annual" ? 12 : 1);
}
export function rupees(amount: number) {
  return "₹" + amount.toLocaleString("en-IN");
}
