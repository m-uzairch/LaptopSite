import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers on Cash on Delivery, shipping times across Pakistan, warranties, and laptop compatibility.",
};

const FAQS = [
  {
    q: "Do you offer Cash on Delivery (COD) across Pakistan?",
    a: "Yes! Cash on Delivery is available in Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta, and 40+ other cities nationwide.",
  },
  {
    q: "How long does delivery take?",
    a: "Orders placed before 4:00 PM ship the same working day. Lahore, Islamabad, and Rawalpindi arrive in 1–2 working days; Karachi and other cities take 2–4 working days.",
  },
  {
    q: "When is delivery free?",
    a: "Orders of Rs 5,000 or more qualify automatically for Free Nationwide Delivery. Orders below that carry a flat Rs 250 courier fee.",
  },
  {
    q: "How does your 1-year warranty work?",
    a: "If a manufacturing defect occurs within the warranty window (6–18 months depending on the item), message us on WhatsApp with your Order ID and a short video for a free replacement.",
  },
  {
    q: "Will USB-C hubs and GaN chargers work with both MacBook and Windows?",
    a: "Yes—our hubs and 100W GaN chargers follow universal USB-C Power Delivery and DisplayPort Alt Mode standards. Check each product's Compatibility tab or ask us on WhatsApp with your exact laptop model.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "FAQ" }]} />

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Frequently Asked Questions
      </h1>
      <p className="mt-2 text-sm text-muted">
        Everything you need to know about ordering, delivery, and warranties.
      </p>

      <div className="mt-8 space-y-4">
        {FAQS.map((item) => (
          <details
            key={item.q}
            open
            className="rounded-card border border-border bg-surface p-5 shadow-soft"
          >
            <summary className="cursor-pointer text-base font-bold text-foreground">
              {item.q}
            </summary>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}

