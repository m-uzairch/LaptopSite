import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and conditions for ordering from DeskCraft PK.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Terms of Service" }]} />

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Terms of Service
      </h1>

      <div className="mt-8 space-y-5 rounded-card border border-border bg-surface p-6 text-sm leading-relaxed text-muted shadow-soft sm:p-8">
        <p>
          All prices are listed in Pakistani Rupees (PKR) unless marked
          &ldquo;Price on request&rdquo;. Promotional coupon codes apply subject
          to minimum order thresholds and expiry dates.
        </p>
        <p>
          Cash on Delivery orders may require brief phone or WhatsApp
          verification for high-value shipments prior to dispatch.
        </p>
        <p>
          Product warranties cover manufacturing defects during normal desk use
          and exclude physical impact or liquid damage.
        </p>
      </div>
    </div>
  );
}

