"use client";

import { MessageCircle } from "lucide-react";
import { useLiveSettings } from "@/lib/api";
import { buildWhatsAppUrl } from "@/lib/utils";

/** Floating WhatsApp support chat button wired to store settings. */
export function WhatsAppFloat() {
  const settings = useLiveSettings();
  const href = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Assalam-o-Alaikum ${settings.brandName}! I have a question about laptop accessories.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-soft-lg transition-transform hover:scale-105"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}

