"use client";

import React, { useState } from "react";
import { Mail, Sparkles } from "lucide-react";
import { useToastStore } from "@/store/toast";
import { Button } from "@/components/ui/Button";

/** Newsletter signup banner offering an instant 10% welcome discount code. */
export function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const showToast = useToastStore((s) => s.show);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      showToast({
        title: "Enter a valid email",
        variant: "error",
      });
      return;
    }
    setSubscribed(true);
    setEmail("");
    showToast({
      title: "Welcome to DeskCraft PK!",
      description: "Use code WELCOME10 at checkout for 10% off.",
      variant: "success",
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-card-lg border border-border bg-pastel-lavender/45 px-6 py-12 text-[#111111] shadow-soft sm:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Get 10% Off Your First Order
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Join the Setup Drop List
          </h2>
          <p className="mt-2 text-sm text-[#3F3F46]">
            Early access to limited mechanical keyboard drops, desk setup
            guides, and subscriber-only PKR deals.
          </p>

          {subscribed ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-emerald-700 shadow-soft">
              Subscribed! Apply code <strong className="text-primary">WELCOME10</strong> at checkout.
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-muted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email address"
                  className="h-11 w-full rounded-full border border-black/10 bg-white pl-10 pr-4 text-sm text-[#111111] placeholder:text-muted focus:border-primary focus:outline-none"
                />
              </div>
              <Button type="submit">Claim 10% Off</Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

