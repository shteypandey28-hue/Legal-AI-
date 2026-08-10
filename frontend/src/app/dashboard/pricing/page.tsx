"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Shield, Zap, Scale, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annually">("monthly");

  const plans = [
    {
      name: "Free Tier",
      description: "For individual lawyers exploring AI.",
      price: "0",
      icon: <Scale className="h-6 w-6 text-white/50" />,
      features: [
        "Up to 2 AI Drafts / month",
        "Basic Allahabad HC Templates",
        "Standard formatting checks",
        "Community support",
      ],
      buttonText: "Current Plan",
      popular: false,
    },
    {
      name: "Starter",
      description: "For solo lawyers with light drafting needs.",
      price: billingCycle === "monthly" ? "799" : "639",
      icon: <Check className="h-6 w-6 text-blue-400" />,
      features: [
        "Up to 8 AI Drafts / month",
        "All UP High Court Templates",
        "Standard formatting checks",
        "Email support",
      ],
      buttonText: "Subscribe",
      popular: false,
      autoRenew: true,
    },
    {
      name: "Professional",
      description: "For active litigators handling high volumes.",
      price: billingCycle === "monthly" ? "2,499" : "1,999",
      icon: <Zap className="h-6 w-6 text-amber-400" />,
      features: [
        "Up to 25 AI Drafts / month",
        "All Tribunals & HC Templates",
        "Advanced Citation Matching",
        "Deep Compliance Check",
        "Priority 24/7 Support",
      ],
      buttonText: "Upgrade Now",
      popular: true,
      glow: "from-amber-500/20 to-orange-600/20",
      autoRenew: true,
    },
    {
      name: "Enterprise Chamber",
      description: "For law firms and large chambers.",
      price: "Custom",
      icon: <Shield className="h-6 w-6 text-purple-400" />,
      features: [
        "Custom Draft Limits",
        "Custom Template Uploads",
        "Multi-user Workspaces",
        "Dedicated Account Manager",
        "On-premise deployment",
      ],
      buttonText: "Contact Sales",
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#050508] text-white pt-20 pb-32 px-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-amber-400 mb-6"
          >
            <Star className="h-4 w-4" /> Usage Limit Reached
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold mb-6"
          >
            Upgrade to <span className="bg-gradient-to-r from-amber-200 via-amber-500 to-orange-500 bg-clip-text text-transparent">Professional</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-white/50 text-lg max-w-2xl mx-auto"
          >
            You've reached your free draft limit. Upgrade your account to continue generating perfectly formatted, jurisdiction-compliant drafts in minutes.
          </motion.p>
        </div>

        {/* Billing Toggle */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center mb-16"
        >
          <div className="flex items-center p-1 bg-white/5 border border-white/10 rounded-xl">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                billingCycle === "monthly" 
                  ? "bg-white/10 text-white shadow-lg" 
                  : "text-white/40 hover:text-white/80"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle("annually")}
              className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                billingCycle === "annually" 
                  ? "bg-white/10 text-white shadow-lg" 
                  : "text-white/40 hover:text-white/80"
              }`}
            >
              Annually <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full border border-amber-500/20">Save 20%</span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className={`relative rounded-3xl border ${
                plan.popular 
                  ? "border-amber-500/50 bg-[#0c0c14] shadow-[0_0_40px_rgba(245,158,11,0.1)]" 
                  : "border-white/10 bg-[#0a0a0f]"
              } p-6 xl:p-8 flex flex-col`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                  <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-black text-xs font-bold uppercase tracking-wider py-1 px-4 rounded-full shadow-lg">
                    Most Popular
                  </div>
                </div>
              )}
              
              {plan.glow && (
                <div className={`absolute inset-0 bg-gradient-to-b ${plan.glow} rounded-3xl opacity-20 pointer-events-none`} />
              )}

              <div className="mb-6 relative z-10">
                <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                  {plan.icon}
                </div>
                <h3 className="text-lg font-bold mb-1">{plan.name}</h3>
                <p className="text-xs text-white/40 h-8">{plan.description}</p>
              </div>

              <div className="mb-6 relative z-10">
                <div className="flex items-baseline gap-1">
                  {plan.price !== "Custom" && <span className="text-xl text-white/50 font-medium">₹</span>}
                  <span className="text-4xl font-black">{plan.price}</span>
                  {plan.price !== "Custom" && <span className="text-white/40 text-sm">/mo</span>}
                </div>
                {plan.price !== "Custom" && plan.autoRenew && (
                  <p className="text-[10px] text-white/30 mt-2 uppercase tracking-wide">Auto-renews. Cancel anytime.</p>
                )}
                {plan.price !== "Custom" && billingCycle === "annually" && (
                  <p className="text-[11px] text-amber-400/80 mt-1">Billed annually at ₹{parseInt(plan.price.replace(',', '')) * 12}</p>
                )}
              </div>

              <div className="flex-1 space-y-3 mb-8 relative z-10">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <div className={`mt-0.5 h-4 w-4 rounded-full flex-shrink-0 flex items-center justify-center ${plan.popular ? 'bg-amber-500/20' : 'bg-white/5'}`}>
                      <Check className={`h-2.5 w-2.5 ${plan.popular ? 'text-amber-400' : 'text-white/50'}`} />
                    </div>
                    <span className="text-xs text-white/70 leading-tight">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                variant={plan.popular ? "default" : "outline"}
                className={`w-full h-10 rounded-xl text-sm font-semibold transition-all relative z-10 ${
                  plan.popular
                    ? "bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-black border-0"
                    : "border-white/10 hover:bg-white/5 text-white"
                }`}
              >
                {plan.buttonText}
                {plan.popular && <ArrowRight className="ml-1.5 h-4 w-4" />}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
