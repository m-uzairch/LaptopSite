"use client";

import Link from "next/link";
import { Camera, Laptop, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { useLiveContent, useLiveSettings } from "@/lib/api";
import { buildWhatsAppUrl } from "@/lib/utils";

/** Storefront footer with navigation, contact info, COD/payment pills, and admin shortcut. */
export function Footer() {
  const settings = useLiveSettings();
  const content = useLiveContent();

  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-lg font-bold text-foreground"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
                <Laptop className="h-5 w-5" />
              </span>
              <span>{settings.brandName}</span>
            </Link>
            <p className="text-sm leading-relaxed text-muted">
              {content.footerTagline}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={`mailto:${settings.contactEmail}`}
                aria-label="Email support"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-primary hover:text-primary"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Hi ${settings.brandName}!`
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-emerald-600 hover:text-emerald-600"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={`https://instagram.com/${settings.instagramHandle.replace(/^@/, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-pink-600 hover:text-pink-600"
              >
                <Camera className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Shop Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/category/laptop-stands-risers" className="hover:text-foreground">
                  Laptop Stands &amp; Risers
                </Link>
              </li>
              <li>
                <Link href="/category/sleeves-bags-backpacks" className="hover:text-foreground">
                  Sleeves, Bags &amp; Backpacks
                </Link>
              </li>
              <li>
                <Link href="/category/usb-c-hubs-docks" className="hover:text-foreground">
                  USB-C Hubs &amp; Docks
                </Link>
              </li>
              <li>
                <Link href="/category/keyboards-mice" className="hover:text-foreground">
                  Keyboards &amp; Mice
                </Link>
              </li>
              <li>
                <Link href="/category/chargers-power-banks-cables" className="hover:text-foreground">
                  Chargers &amp; Power Banks
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Support &amp; Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/about" className="hover:text-foreground">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground">
                  Contact &amp; WhatsApp
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-foreground">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/shipping-returns" className="hover:text-foreground">
                  Shipping &amp; Returns
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-foreground">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Contact &amp; Payments
            </h3>
            <div className="space-y-1.5 text-sm text-muted">
              <p>{settings.contactEmail}</p>
              <p>WhatsApp: {settings.whatsappNumber}</p>
              <p>Instagram: {settings.instagramHandle}</p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground">
                Cash on Delivery
              </span>
              <span className="rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-muted">
                Bank Transfer
              </span>
              <span className="rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-muted">
                JazzCash / Easypaisa
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted sm:flex-row">
          <p>{content.footerCopyright}</p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 font-medium text-muted transition-colors hover:border-primary hover:text-primary"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Panel
          </Link>
        </div>
      </div>
    </footer>
  );
}
