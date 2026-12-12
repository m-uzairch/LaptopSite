"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MessageCircle, MapPin, CheckCircle2 } from "lucide-react";
import { useLiveSettings } from "@/lib/api";
import { buildWhatsAppUrl } from "@/lib/utils";
import { ContactFormValues, contactSchema } from "@/lib/validators";
import { useToastStore } from "@/store/toast";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function ContactPage() {
  const settings = useLiveSettings();
  const showToast = useToastStore((s) => s.show);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    // MOCK: Simulates contact form submission until Stage 2 email/ticket backend.
    await new Promise((r) => setTimeout(r, 250));
    setSent(true);
    reset();
    showToast({
      title: "Message received!",
      description: `Thanks ${data.name}, our team will reply within 24 hours.`,
      variant: "success",
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Contact" }]} />

      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Get in Touch
        </h1>
        <p className="mt-2 text-sm text-muted">
          Questions about USB-C compatibility, bulk office orders, or COD
          delivery? Chat with us on WhatsApp or drop a message below.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-card border border-border bg-surface p-6 shadow-soft space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-pastel-mint text-emerald-800">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  WhatsApp Support (Fastest)
                </h2>
                <p className="text-xs text-muted">{settings.whatsappNumber}</p>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    `Assalam-o-Alaikum ${settings.brandName}, I need help choosing an accessory.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-1.5 text-xs font-semibold text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5 border-t border-border pt-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-pastel-lavender text-primary">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-foreground">Email</h2>
                <p className="text-xs text-muted">{settings.contactEmail}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 border-t border-border pt-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-pastel-sky text-sky-900">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  Dispatch Hub
                </h2>
                <p className="text-xs text-muted">
                  Gulberg III, Lahore · Shipping nationwide across Pakistan
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-card border border-border bg-pastel-peach/45 p-5 text-[#111111]">
            <p className="text-sm font-bold">Looking for quick answers?</p>
            <p className="mt-1 text-xs opacity-80">
              Check delivery timelines, warranty claims, and return rules in our
              FAQ.
            </p>
            <Link
              href="/faq"
              className="mt-3 inline-block text-xs font-bold text-primary hover:underline"
            >
              Read FAQs →
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-card border border-border bg-surface p-6 shadow-soft">
            {sent ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h2 className="mt-3 text-xl font-bold text-foreground">
                  Message Sent!
                </h2>
                <p className="mt-1 text-sm text-muted">
                  We will reply to your email shortly.
                </p>
                <Button
                  variant="outline"
                  onClick={() => setSent(false)}
                  className="mt-5"
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <h2 className="text-lg font-bold text-foreground">
                  Send a Message
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Your Name"
                    placeholder="Ayesha Siddiqui"
                    error={errors.name?.message}
                    {...register("name")}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="you@example.com"
                    error={errors.email?.message}
                    {...register("email")}
                  />
                </div>
                <Input
                  label="Subject"
                  placeholder="Compatibility question / Bulk order"
                  error={errors.subject?.message}
                  {...register("subject")}
                />
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Tell us your laptop model or question..."
                    {...register("message")}
                    className="w-full rounded-2xl border border-border bg-surface p-3.5 text-sm text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none"
                  />
                  {errors.message && (
                    <p className="text-xs font-medium text-red-600">
                      {errors.message.message}
                    </p>
                  )}
                </div>
                <Button type="submit" isLoading={isSubmitting}>
                  Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

