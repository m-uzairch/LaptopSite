import { z } from "zod";

/** Pakistani phone format: +923XXXXXXXXX, 923XXXXXXXXX, or 03XXXXXXXXX (with optional spaces/dashes). */
export const pakistaniPhoneRegex = /^(?:\+92|92|0)?3\d{9}$/;

export function normalizePakistaniPhone(raw: string): string {
  return raw.replace(/[\s()-]/g, "");
}

export const checkoutSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(3, "Please enter your full name (at least 3 characters)."),
  phone: z
    .string()
    .trim()
    .transform((val) => normalizePakistaniPhone(val))
    .refine((val) => pakistaniPhoneRegex.test(val), {
      message: "Enter a valid Pakistani mobile number (e.g. 03001234567 or +923001234567).",
    }),
  email: z.string().trim().email("Enter a valid email address."),
  city: z.string().trim().min(2, "Please select your city."),
  address: z
    .string()
    .trim()
    .min(10, "Please provide your complete street address and landmarks."),
  notes: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["cod", "bank", "wallet"]),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required."),
  email: z.string().trim().email("Valid email is required."),
  subject: z.string().trim().min(3, "Subject is required."),
  message: z.string().trim().min(10, "Message must be at least 10 characters."),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

export const productFormSchema = z.object({
  name: z.string().trim().min(3, "Product name must be at least 3 characters."),
  slug: z
    .string()
    .trim()
    .min(3, "Slug is required.")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  sku: z.string().trim().min(2, "SKU is required."),
  category: z.string().trim().min(1, "Select a category."),
  price: z.coerce.number().min(0, "Price must be 0 or greater."),
  compareAtPrice: z
    .union([z.coerce.number().min(0), z.nan(), z.literal("")])
    .optional()
    .transform((val) => (typeof val === "number" && !Number.isNaN(val) && val > 0 ? val : undefined)),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative."),
  shortDescription: z.string().trim().min(10, "Short description must be at least 10 characters."),
  description: z.string().trim().min(20, "Full description must be at least 20 characters."),
  showPrice: z.boolean(),
  isVisible: z.boolean(),
  featured: z.boolean(),
  badges: z.array(z.enum(["New", "Bestseller", "Sale", "Limited"])),
  compatibility: z.array(z.string().trim().min(1)).min(1, "Add at least one compatibility tag."),
  features: z.array(z.string().trim().min(1)).min(1, "Add at least one feature."),
  images: z.array(z.string().trim().min(1)).min(1, "Add at least one image."),
  colors: z.array(
    z.object({
      name: z.string().trim().min(1, "Color name required"),
      hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Valid hex color required"),
    })
  ),
  specs: z.array(
    z.object({
      key: z.string().trim().min(1),
      value: z.string().trim().min(1),
    })
  ),
  seoTitle: z.string().trim().max(70).optional(),
  seoDescription: z.string().trim().max(160).optional(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required."),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, and hyphens only."),
  description: z.string().trim().min(5, "Description is required."),
  coverImage: z.string().trim().min(1, "Cover image URL is required."),
  isVisible: z.boolean(),
});

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Code must be at least 3 characters.")
    .transform((v) => v.toUpperCase()),
  type: z.enum(["percentage", "fixed"]),
  value: z.coerce.number().positive("Value must be greater than 0."),
  minOrder: z.coerce.number().min(0, "Minimum order cannot be negative."),
  expiryDate: z.string().trim().min(1, "Expiry date is required."),
  isActive: z.boolean(),
});

