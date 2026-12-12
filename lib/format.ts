/** Format a numeric PKR amount as e.g. "Rs 4,999". */
export function formatPrice(amount: number, currencyLabel = "Rs"): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${currencyLabel} ${safe.toLocaleString("en-PK")}`;
}

/** Calculate percentage discount between compareAtPrice and current price. */
export function getDiscountPercent(
  price: number,
  compareAtPrice?: number
): number {
  if (!compareAtPrice || compareAtPrice <= price || price <= 0) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

/** Format an ISO date string into a readable short date. */
export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

