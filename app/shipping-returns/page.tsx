import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description:
    "Nationwide COD delivery timelines, free shipping threshold, and 7-day easy returns policy.",
};

export default function ShippingReturnsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Shipping & Returns" }]} />

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Shipping &amp; Returns Policy
      </h1>

      <div className="mt-8 space-y-6 rounded-card border border-border bg-surface p-6 text-sm leading-relaxed text-muted shadow-soft sm:p-8">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">
            1. Nationwide Delivery Timelines
          </h2>
          <p>
            All confirmed orders are dispatched from our Lahore fulfillment hub
            via trusted courier partners (TCS / Leopards / PostEx). Major cities
            receive parcels within 1–3 working days; remote areas may take 3–5
            working days.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">
            2. Delivery Charges
          </h2>
          <p>
            Orders of <strong>Rs 5,000 or above</strong> ship completely free
            across Pakistan. A flat Rs 250 shipping fee applies on orders under
            Rs 5,000.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">
            3. 7-Day Easy Returns &amp; Exchanges
          </h2>
          <p>
            If an item arrives damaged, defective, or incompatible with your
            laptop, contact us within 7 days of delivery with your Order ID. We
            arrange a quick replacement or full refund via bank transfer /
            JazzCash once the returned item is inspected in its original
            packaging.
          </p>
        </section>
      </div>
    </div>
  );
}

