import type { MetadataRoute } from "next";
import { SEED_CATEGORIES } from "@/data/categories";
import { SEED_PRODUCTS } from "@/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://deskcraft.pk";
  const staticRoutes = [
    "",
    "/shop",
    "/cart",
    "/checkout",
    "/wishlist",
    "/about",
    "/contact",
    "/faq",
    "/shipping-returns",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const categoryRoutes = SEED_CATEGORIES.map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    lastModified: new Date(),
  }));

  const productRoutes = SEED_PRODUCTS.map((prod) => ({
    url: `${baseUrl}/product/${prod.slug}`,
    lastModified: new Date(prod.updatedAt),
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}

