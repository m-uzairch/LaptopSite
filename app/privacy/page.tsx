import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How DeskCraft PK handles customer contact and order data.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Privacy Policy" }]} />

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Privacy Policy
      </h1>

      <div className="mt-8 space-y-5 rounded-card border border-border bg-surface p-6 text-sm leading-relaxed text-muted shadow-soft sm:p-8">
        <p>
          DeskCraft PK collects only the information necessary to process and
          deliver your orders (full name, mobile number, email address, and
          shipping address).
        </p>
        <p>
          In this Stage 1 frontend preview, cart items, wishlists, and order
          summaries are stored locally in your browser&apos;s{" "}
          <code>localStorage</code> and are never transmitted to external
          third-party trackers.
        </p>
        <p>
          We never sell or rent customer phone numbers or email addresses. To
          request data deletion or order updates, email{" "}
          <strong>support@deskcraft.pk</strong>.
        </p>
      </div>
    </div>
  );
}

