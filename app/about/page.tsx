import type { Metadata } from "next";
import Link from "next/link";
import { Award, Cpu, ShieldCheck, Truck } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how DeskCraft PK crafts and curates reliable laptop accessories for students, developers, and creators across Pakistan.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "About Us" }]} />

      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <span className="inline-block rounded-full bg-pastel-lavender px-3.5 py-1 text-xs font-semibold text-[#111111]">
            Our Story
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Built for long sprints, power cuts, and clean desks.
          </h1>
          <p className="text-base leading-relaxed text-muted">
            DeskCraft PK started in Lahore with a simple frustration: finding
            sturdy aluminum laptop stands, genuine 100W GaN chargers, and
            low-profile mechanical keyboards shouldn&apos;t mean gambling on
            fragile knockoffs.
          </p>
          <p className="text-base leading-relaxed text-muted">
            Every product in our catalog is stress-tested with MacBooks,
            ThinkPads, and gaming rigs used across Pakistan—backed by nationwide
            Cash on Delivery and a straightforward 1-year replacement warranty.
          </p>
          <div className="pt-2">
            <Link href="/shop">
              <Button size="lg">Browse the Collection</Button>
            </Link>
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-card-lg border border-border bg-surface shadow-soft-lg lg:col-span-6">
          <SafeImage
            src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=80"
            alt="Developers collaborating on laptops"
            fill
            sizes="(max-width: 1024px) 100vw, 580px"
            className="object-cover"
          />
        </div>
      </div>

      <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Award,
            title: "Tested Hardware",
            desc: "Every stand, hub, and GaN charger is checked for thermal safety and build rigidity.",
            tone: "bg-pastel-mint/45",
          },
          {
            icon: Truck,
            title: "Nationwide COD",
            desc: "Fast 1–3 day courier dispatch to Lahore, Karachi, Islamabad, and 40+ cities.",
            tone: "bg-pastel-sky/45",
          },
          {
            icon: ShieldCheck,
            title: "1-Year Warranty",
            desc: "Transparent replacement warranty handled directly over WhatsApp.",
            tone: "bg-pastel-lavender/45",
          },
          {
            icon: Cpu,
            title: "Setup Advisory",
            desc: "Unsure which hub fits your laptop? Message us for exact port matching.",
            tone: "bg-pastel-peach/45",
          },
        ].map((item) => (
          <div
            key={item.title}
            className={`rounded-card border border-border p-6 text-[#111111] ${item.tone}`}
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-soft">
              <item.icon className="h-5 w-5 text-primary" />
            </div>
            <h2 className="text-base font-bold">{item.title}</h2>
            <p className="mt-1.5 text-sm opacity-80">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

