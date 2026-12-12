# Build Prompt: Laptop Accessories E-commerce Website — Stage 1: Frontend (Storefront + Admin Panel)

> Paste this whole file into Antigravity (or keep it in the project root and tell the agent: "Read `prompt.md` and follow it exactly").
> Replace every `[PLACEHOLDER]` before starting.

---

## 1. Your Role

You are a senior frontend engineer and UI designer. Build the **frontend** of a production-quality, fully responsive e-commerce website for a laptop accessories brand. It has two parts:

1. **Customer storefront** – homepage, shop, product pages, cart, checkout and all content pages.
2. **Admin panel** – where the store owner manages products, prices, price visibility, categories, orders and store content.

This is **Stage 1: frontend only**. There is no backend yet. All data is mock data persisted in the browser, structured so a real backend can replace it in Stage 2 without rewriting the UI. Work in **phases** (see Section 13). Before writing code, produce a short implementation plan and folder structure, then build phase by phase, verifying each phase in the browser before moving on.

---

## 2. Brand Brief

| Field | Value |
|---|---|
| Brand name | `[BRAND NAME]` |
| Tagline | `[e.g. "Gear that keeps up with you."]` |
| Audience | Students, freelancers, remote workers, developers, designers, gamers (18–35) |
| Market | Pakistan first (currency **PKR**, cash on delivery), ready to expand |
| Personality | Modern, clean, tech-savvy, trustworthy, a little playful |
| Contact | `[email]`, `[WhatsApp number]`, `[Instagram handle]` |

---

## 3. Tech Stack

- **Framework:** Next.js 14+ (App Router) with TypeScript
- **Styling:** Tailwind CSS (design tokens in `tailwind.config.ts`)
- **Animation:** Framer Motion (+ Lenis for smooth scroll, optional)
- **State:** Zustand for cart and wishlist, persisted to `localStorage`
- **Forms/validation:** React Hook Form + Zod
- **Icons:** Lucide React
- **Images:** `next/image`; use high-quality Unsplash placeholder images of laptop accessories
- **Data:** Typed seed data in `/data`, loaded into persisted Zustand stores (`products`, `categories`, `settings`, `orders`)
- **Tables (admin):** TanStack Table
- **Deployment target:** Vercel

### Data flow (important)
- The storefront and the admin panel read from and write to the **same** stores, so any admin change (price, visibility, new product, deletion) appears on the storefront **instantly**, and survives a page refresh.
- On first load, stores are seeded from `/data`. Admin has a **"Reset demo data"** action that restores the seed.
- All reads and writes go through `lib/api.ts` using **async functions shaped like future REST endpoints** (`getProducts()`, `getProduct(slug)`, `createProduct(data)`, `updateProduct(id, data)`, `deleteProduct(id)`, `updateSettings(data)`, etc.). Components never touch the stores directly for data, so Stage 2 only replaces the inside of `lib/api.ts`.
- No database, API routes, real authentication or payment gateway in this stage.

---

## 4. Product Catalogue

Create **at least 24 realistic products** across these categories (3+ each):

1. Laptop Stands & Risers
2. Sleeves, Bags & Backpacks
3. USB-C Hubs & Docking Stations
4. Keyboards & Mice
5. Chargers, Power Banks & Cables
6. Cooling Pads
7. Desk Mats & Desk Setup
8. Screen Protectors & Skins

### Product data model

```ts
type Product = {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  price: number;            // PKR
  compareAtPrice?: number;  // for sale badges
  rating: number;           // 0–5
  reviewCount: number;
  stock: number;
  badges?: ("New" | "Bestseller" | "Sale" | "Limited")[];
  colors?: { name: string; hex: string }[];
  compatibility: string[];  // e.g. ["MacBook Air 13\"", "Laptops 13–15.6\""]
  shortDescription: string;
  description: string;
  features: string[];
  specs: Record<string, string>; // material, weight, ports, dimensions, warranty
  images: string[];          // 3–5 per product
  featured?: boolean;
  showPrice: boolean;        // admin can hide/show the price
  isVisible: boolean;        // admin can hide the whole product from the store
  sku: string;
  seo?: { title?: string; description?: string };
  createdAt: string;
  updatedAt: string;
};
```

Also create a `reviews` dataset (2–5 per product) and a `categories` dataset with name, slug, description, and cover image.

---

## 5. Pages & Routes

| Route | Contents |
|---|---|
| `/` | Home (see Section 6) |
| `/shop` | All products with filters, sort, search, pagination or infinite scroll |
| `/category/[slug]` | Category landing with banner + filtered grid |
| `/product/[slug]` | Product detail page |
| `/cart` | Full cart page |
| `/checkout` | Checkout form + order summary |
| `/order-success` | Confirmation with generated order ID |
| `/wishlist` | Saved products |
| `/about` | Brand story, values, why choose us |
| `/contact` | Contact form, WhatsApp button, FAQ |
| `/faq`, `/shipping-returns`, `/privacy`, `/terms` | Simple content pages |
| `404` | Custom, on-brand not-found page |
| `/admin/*` | Admin panel (see Section 8) |

---

## 6. Homepage Sections (in order)

1. **Announcement bar** – e.g. "Free delivery on orders over Rs 5,000 · COD available nationwide"
2. **Sticky header** – logo, nav, search, wishlist, cart icon with animated count badge; turns glassy on scroll; mobile hamburger drawer
3. **Hero** – bold headline, subtext, two CTAs ("Shop Now", "Explore Setups"), a floating/parallax product composition (laptop + stand + mouse) that reacts subtly to the cursor
4. **Category grid** – 8 category cards with hover lift and image zoom
5. **Bestsellers** – horizontal product carousel
6. **"Build Your Setup"** – interactive desk scene with hotspots; clicking a hotspot shows a product card with "Add to cart"
7. **Feature strip** – Fast delivery · 1-year warranty · Easy returns · Secure COD
8. **New arrivals** grid
9. **Shop by device** – tabs: MacBook / Windows laptops / Gaming laptops, each filtering compatible products
10. **Testimonials** – auto-scrolling marquee of reviews
11. **Instagram / UGC gallery** – grid of setup photos
12. **Newsletter** signup with discount incentive
13. **Footer** – links, contact, socials, payment icons, copyright

---

## 7. Core Features

### Shop & filtering
- Filters: category, price range slider, color, compatibility, rating, in-stock only
- Sort: Featured, Price low→high, Price high→low, Newest, Top rated
- Live search with debounced suggestions dropdown (product image, name, price)
- Filter state synced to URL query params
- Active filter chips with "Clear all"
- Skeleton loaders while content loads

### Product detail
- Image gallery with thumbnails, zoom on hover, swipe on mobile
- Color selector, quantity stepper, stock indicator ("Only 3 left")
- Add to cart + Buy now + Wishlist toggle
- Tabs: Description · Specifications · Compatibility · Reviews
- Rating breakdown bars and review list
- "Frequently bought together" bundle with combined price
- Related products carousel
- Sticky add-to-cart bar on mobile
- Recently viewed products

### Cart
- Slide-in cart drawer from header + full `/cart` page
- Update quantity, remove item, subtotal, delivery fee logic (free over Rs 5,000)
- Coupon field (mock codes: `WELCOME10` = 10% off, `SETUP500` = Rs 500 off over Rs 4,000)
- Free-delivery progress bar
- Empty state with CTA

### Checkout
- Fields: full name, phone (Pakistani format validation), email, city (dropdown of major cities), full address, order notes
- Payment options: **Cash on Delivery** (default), Bank Transfer, JazzCash / Easypaisa (UI only, marked "coming soon" if not wired)
- Order summary sidebar
- On submit: validate with Zod, generate order ID, save order to `localStorage`, clear cart, redirect to `/order-success`
- "Confirm order on WhatsApp" button that opens a prefilled WhatsApp message with the order details

### Other
- Wishlist persisted in `localStorage`
- Toast notifications (add to cart, wishlist, coupon applied)
- Quick-view modal from product cards
- Back-to-top button
- Floating WhatsApp chat button

---

## 8. Admin Panel (Frontend Only)

A separate area at `/admin` with its own layout: collapsible left sidebar, top bar (search, "View store" link, profile menu), clean and denser than the storefront but using the same design tokens. Fully responsive (sidebar becomes a drawer on mobile).

### 8.1 Access (mock)
- `/admin/login` with email + password checked against values in `.env.local` (`NEXT_PUBLIC_ADMIN_EMAIL`, `NEXT_PUBLIC_ADMIN_PASSWORD`)
- Session flag in `localStorage`; an admin layout guard redirects to login if missing; logout button
- Mark clearly as `// MOCK:` — real auth comes in Stage 2

### 8.2 Admin routes
| Route | Purpose |
|---|---|
| `/admin` | Dashboard |
| `/admin/products` | Products table |
| `/admin/products/new` | Add product |
| `/admin/products/[id]` | Edit product |
| `/admin/categories` | Manage categories |
| `/admin/orders` | View and update orders |
| `/admin/coupons` | Manage coupon codes |
| `/admin/content` | Edit homepage and store content |
| `/admin/settings` | Store settings |

### 8.3 Dashboard
- Stat cards: total products, visible vs hidden products, products with hidden price, total orders, revenue (from mock orders)
- Low-stock alerts (stock ≤ 5) with quick "Edit" links
- Recent orders list
- Quick actions: Add product, View store

### 8.4 Products table (`/admin/products`)
- Columns: thumbnail, name, SKU, category, price, stock, **Price shown** toggle, **Visible** toggle, badges, last updated, actions
- Search by name/SKU; filter by category, visibility, price shown/hidden, stock status; sortable columns; pagination
- **Inline price editing**: click the price, type a new value, press Enter to save (Esc cancels)
- **Inline toggles** for "Price shown" and "Visible" that save instantly with a toast
- Row actions: Edit, Duplicate, View on store, Delete
- **Bulk actions** on selected rows: delete, hide/show products, hide/show prices, change category, apply % price increase/decrease
- Delete uses a custom confirmation modal (never `window.confirm`) and an **Undo** toast for 5 seconds
- Export products as JSON/CSV; import JSON

### 8.5 Add / Edit product form
Every product field is editable:
- **Basics:** name, auto-generated slug (editable), SKU, category, short description, rich description
- **Pricing:** price, compare-at price (shows calculated discount %), **"Show price on store" switch**
- **Inventory:** stock quantity, low-stock indicator
- **Visibility:** "Visible on store" switch, "Featured on homepage" switch, badges (New, Bestseller, Sale, Limited)
- **Media:** add images by URL or upload (stored as data URL for now), drag to reorder, set main image, remove
- **Variants:** colors (name + color picker)
- **Details:** features list (add/remove/reorder), specs as key–value rows, compatibility tags
- **SEO:** meta title and description with character counters
- Live **preview card** showing exactly how the product card will look on the store, including hidden-price state
- Zod validation with inline errors; sticky Save / Cancel bar; warn on unsaved changes when leaving the page

### 8.6 Price visibility rules (storefront behaviour)
When `showPrice` is **false** for a product:
- Product card and product page show **"Price on request"** instead of the price; compare-at price and Sale badge are hidden
- "Add to cart" and "Buy now" are replaced by **"Ask price on WhatsApp"** (prefilled message with product name and link)
- The product is excluded from price filtering and placed last when sorting by price
- It cannot be added to the cart (also guarded in the cart store)

When `isVisible` is **false**: the product is removed from all storefront listings, search, carousels and related products, and its product page shows the 404 page to customers. Admins still see it in the table.

Settings also include a **global "Hide all prices" switch** that applies the rules above store-wide.

### 8.7 Categories
Add, edit, delete, reorder categories (name, slug, description, cover image, visible toggle). Block deleting a category that still has products, or offer to move them first.

### 8.8 Orders
Table of orders placed through checkout (from the orders store): order ID, customer, city, items, total, payment method, status, date. Order detail drawer; change status (Pending → Confirmed → Shipped → Delivered / Cancelled).

### 8.9 Coupons
Create, edit, enable/disable and delete coupon codes: type (percentage / fixed), value, minimum order, expiry date. Checkout uses these instead of hard-coded codes.

### 8.10 Store content & settings
- **Content:** announcement bar text and on/off, hero headline/subtext/CTA labels/image, featured sections on/off and order, testimonials, footer text
- **Settings:** store name, logo, contact email, WhatsApp number, social links, currency label, free-delivery threshold, delivery fee, global "Hide all prices", maintenance-mode banner
- **Danger zone:** Reset demo data (with confirmation)

---

## 9. Design System

> Defaults below; override with the brand's own guideline if one exists.

- **Style:** modern, minimal yet bold; generous whitespace; large confident typography
- **Colors:** soft pastel palette with one strong accent
  - Background: `#FAFAF7`
  - Surface: `#FFFFFF`
  - Text: `#111111` / muted `#6B6B6B`
  - Pastel accents: lavender `#D9D2FF`, mint `#CDEFE3`, peach `#FFDCC8`, sky `#CFE6FF`
  - Primary accent (CTAs): `[e.g. #4F46E5]`
- **Font:** Poppins (via `next/font`), headings 600–700, body 400
- **Radius:** 16–24px cards, pill buttons
- **Shadows:** soft and layered; stronger on hover
- **Dark mode:** optional toggle using the same tokens

### Motion & interaction
- Page transitions with Framer Motion
- Scroll-reveal (fade + slide up, staggered) on sections
- Product cards: lift, shadow grow, second image swap on hover
- Buttons: subtle scale and magnetic effect on desktop
- Hero: parallax layers + mouse-follow tilt (3D feel with CSS transforms)
- Cart icon bounce when an item is added; fly-to-cart animation
- Respect `prefers-reduced-motion`

---

## 10. Components to Build

`Header`, `MobileNav`, `SearchBar`, `CartDrawer`, `ProductCard`, `ProductGrid`, `QuickViewModal`, `FilterSidebar`, `FilterChips`, `PriceSlider`, `ImageGallery`, `RatingStars`, `ReviewList`, `QuantityStepper`, `ColorSwatch`, `Badge`, `Button`, `Input`, `Toast`, `Carousel`, `SetupHotspots`, `Marquee`, `Newsletter`, `Footer`, `Breadcrumbs`, `EmptyState`, `Skeleton`.

All components: typed props, reusable, accessible, documented with a one-line comment.

---

## 11. Folder Structure

```
/app
  /(shop)/shop, /category/[slug], /product/[slug]
  /cart /checkout /order-success /wishlist
  /about /contact /faq /shipping-returns /privacy /terms
  /admin/login, /admin, /admin/products, /admin/products/new, /admin/products/[id]
  /admin/categories /admin/orders /admin/coupons /admin/content /admin/settings
  layout.tsx  page.tsx  not-found.tsx
/components
  /layout /product /cart /checkout /ui /home
  /admin       Sidebar, Topbar, DataTable, ProductForm, ImageManager, ConfirmModal, StatCard, InlinePriceEdit
/data        products.ts categories.ts reviews.ts coupons.ts settings.ts (seed only)
/lib         api.ts utils.ts format.ts validators.ts auth.ts (mock)
/store       products.ts categories.ts orders.ts coupons.ts settings.ts cart.ts wishlist.ts recentlyViewed.ts
/types       index.ts
/public      logo, favicon, og-image
```

---

## 12. Quality Requirements

- **Responsive:** mobile-first; test at 360, 768, 1024, 1440px
- **Performance:** Lighthouse 90+ on storefront pages; lazy-load images. Because products live in a browser store in this stage, product and category pages render from the store on the client; static generation comes in Stage 2 with the backend
- **SEO:** per-page metadata, Open Graph images, product JSON-LD structured data, `sitemap.xml`, `robots.txt`, semantic HTML
- **Accessibility:** keyboard navigation, focus states, alt text, ARIA labels on icon buttons, color contrast AA
- **Formatting:** prices as `Rs 4,999` using a single `formatPrice()` helper
- **Code:** TypeScript strict mode, no `any`, ESLint clean, no console errors

---

## 13. Build Phases

Complete and verify each phase before starting the next. After each phase, summarize what was done and what is next.

1. **Setup** – project scaffold, Tailwind tokens, fonts, layout, header, footer
2. **Data layer** – types, seed data, persisted stores (products, categories, orders, coupons, settings, cart, wishlist), `lib/api.ts`
3. **Home page** – all sections with animations
4. **Shop & category** – grid, filters, sort, search, URL sync
5. **Product page** – gallery, variants, tabs, reviews, related products
6. **Cart & wishlist** – Zustand stores, drawer, cart page, coupons
7. **Checkout** – form, validation, order success, WhatsApp handoff (orders saved to the orders store)
8. **Content pages** – about, contact, FAQ, policies, 404
9. **Admin foundation** – admin layout, mock login and route guard, dashboard
10. **Admin products** – products table, inline price edit, price/visibility toggles, bulk actions, add/edit/duplicate/delete, product form with live preview
11. **Admin store management** – categories, orders, coupons, content, settings, reset demo data
12. **Integration check** – confirm every admin change shows correctly on the storefront (prices, hidden prices, hidden products, new/deleted products, content, settings)
13. **Polish** – motion refinements, SEO, accessibility, performance audit, responsive fixes

---

## 14. Acceptance Checklist

- [ ] A user can browse, filter, search, and open any product
- [ ] Add to cart works from cards, quick view, and product page
- [ ] Cart persists after refresh; quantities and totals are correct
- [ ] Coupons and free-delivery threshold apply correctly
- [ ] Checkout validates inputs and creates an order ID
- [ ] Wishlist works and persists
- [ ] Every page looks right on mobile and desktop
- [ ] No console errors, no broken images or links
- [ ] Lighthouse 90+ on the home and product pages
- [ ] Admin pages cannot be opened without logging in
- [ ] Admin can add, edit, duplicate and delete any product, and the storefront updates instantly
- [ ] Admin can change a price inline or in the form, and the new price shows everywhere
- [ ] Hiding a price shows "Price on request" and blocks add to cart; showing it restores everything
- [ ] Hiding a product removes it from the storefront and makes its page 404 for customers
- [ ] Category, coupon, content and settings changes reflect on the storefront
- [ ] All admin changes survive a page refresh; "Reset demo data" restores the seed

---

## 15. Rules for the Agent

- Do not skip phases or leave `TODO`s in shipped code.
- Frontend only in this stage: no database, API routes or real auth. Mark every mock-only piece with `// MOCK:` so it is easy to find in Stage 2.
- Components must get data only through `lib/api.ts`, never by importing seed data directly.
- Do not invent extra pages or features not listed here without asking.
- If a requirement is unclear, choose the simplest sensible option and note it in your summary.
- Keep everything consistent with the design system in Section 9.
- At the end, provide a `README.md` with setup steps, folder overview, and how to swap mock data for a real backend.
