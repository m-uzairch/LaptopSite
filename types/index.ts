export type CategorySlug =
  | "laptop-stands-risers"
  | "sleeves-bags-backpacks"
  | "usb-c-hubs-docks"
  | "keyboards-mice"
  | "chargers-power-banks-cables"
  | "cooling-pads"
  | "desk-mats-desk-setup"
  | "screen-protectors-skins"
  | (string & {});

export type ProductBadge = "New" | "Bestseller" | "Sale" | "Limited";

export type ProductColor = {
  name: string;
  hex: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  price: number; // PKR
  compareAtPrice?: number; // for sale badges
  rating: number; // 0-5
  reviewCount: number;
  stock: number;
  badges?: ProductBadge[];
  colors?: ProductColor[];
  compatibility: string[]; // e.g. ["MacBook Air 13\"", "Laptops 13-15.6\""]
  shortDescription: string;
  description: string;
  features: string[];
  specs: Record<string, string>; // material, weight, ports, dimensions, warranty
  images: string[]; // 3-5 per product
  featured?: boolean;
  showPrice: boolean; // admin can hide/show the price
  isVisible: boolean; // admin can hide the whole product from the store
  sku: string;
  seo?: { title?: string; description?: string };
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  id: string;
  name: string;
  slug: CategorySlug;
  description: string;
  coverImage: string;
  isVisible: boolean;
  order: number;
};

export type Review = {
  id: string;
  productId: string;
  author: string;
  city: string;
  rating: number; // 1-5
  title: string;
  comment: string;
  verified: boolean;
  createdAt: string;
};

export type CouponType = "percentage" | "fixed";

export type Coupon = {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minOrder: number;
  expiryDate: string; // YYYY-MM-DD
  isActive: boolean;
};

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export type PaymentMethod = "cod" | "bank" | "wallet";

export type OrderItem = {
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
  selectedColor?: string;
};

export type Order = {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
};

export type CartItem = {
  productId: string;
  quantity: number;
  selectedColor?: string;
};

export type StoreSettings = {
  brandName: string;
  tagline: string;
  logoText: string;
  contactEmail: string;
  whatsappNumber: string;
  instagramHandle: string;
  currencyLabel: string;
  freeDeliveryThreshold: number;
  deliveryFee: number;
  hideAllPrices: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
};

export type HomeSectionId =
  | "hero"
  | "categories"
  | "bestsellers"
  | "setupHotspots"
  | "features"
  | "newArrivals"
  | "shopByDevice"
  | "testimonials"
  | "ugcGallery"
  | "newsletter";

export type TestimonialItem = {
  id: string;
  name: string;
  role: string;
  city: string;
  rating: number;
  quote: string;
};

export type StoreContent = {
  announcementEnabled: boolean;
  announcementText: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImage: string;
  sectionOrder: HomeSectionId[];
  enabledSections: Record<HomeSectionId, boolean>;
  testimonials: TestimonialItem[];
  footerTagline: string;
  footerCopyright: string;
};

export type ShopFilterParams = {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  color?: string;
  compatibility?: string;
  minRating?: number;
  inStock?: boolean;
  sort?: "featured" | "price-asc" | "price-desc" | "newest" | "rating";
};

