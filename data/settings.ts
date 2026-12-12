import { Order, StoreContent, StoreSettings } from "@/types";

export const PAKISTAN_CITIES: string[] = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Sialkot",
  "Gujranwala",
  "Hyderabad",
  "Bahawalpur",
  "Abbottabad",
  "Sargodha",
  "Other City",
];

export const SEED_SETTINGS: StoreSettings = {
  brandName: "DeskCraft PK",
  tagline: "Gear that keeps up with you.",
  logoText: "DeskCraft",
  contactEmail: "support@deskcraft.pk",
  whatsappNumber: "+92 300 1234567",
  instagramHandle: "@deskcraft.pk",
  currencyLabel: "Rs",
  freeDeliveryThreshold: 5000,
  deliveryFee: 250,
  hideAllPrices: false,
  maintenanceMode: false,
  maintenanceMessage:
    "Scheduled inventory update in progress — orders via WhatsApp are still open!",
};

export const SEED_CONTENT: StoreContent = {
  announcementEnabled: true,
  announcementText:
    "Free delivery on orders over Rs 5,000 · Cash on Delivery available nationwide · Use WELCOME10 for 10% off",
  heroBadge: "Built for Creators, Coders & Gamers in Pakistan",
  heroTitle: "Upgrade every hour at your laptop.",
  heroSubtitle:
    "Precision aluminum stands, 100W GaN power for load-shedding resilience, mechanical keyboards, and clean desk essentials—delivered to your door with COD.",
  heroPrimaryCta: "Shop Now",
  heroSecondaryCta: "Explore Setups",
  heroImage:
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
  sectionOrder: [
    "hero",
    "categories",
    "bestsellers",
    "setupHotspots",
    "features",
    "newArrivals",
    "shopByDevice",
    "testimonials",
    "ugcGallery",
    "newsletter",
  ],
  enabledSections: {
    hero: true,
    categories: true,
    bestsellers: true,
    setupHotspots: true,
    features: true,
    newArrivals: true,
    shopByDevice: true,
    testimonials: true,
    ugcGallery: true,
    newsletter: true,
  },
  testimonials: [
    {
      id: "test_1",
      name: "Hamza Tariq",
      role: "Full-Stack Developer",
      city: "Lahore",
      rating: 5,
      quote:
        "The AeroLift Pro stand completely saved my neck during 10-hour coding sprints. Solid aluminum with zero wobble.",
    },
    {
      id: "test_2",
      name: "Ayesha Siddiqui",
      role: "UI/UX Designer",
      city: "Karachi",
      rating: 5,
      quote:
        "Ordered the wool desk mat and a 9-in-1 USB-C hub—arrived next day via COD and the packaging felt truly premium.",
    },
    {
      id: "test_3",
      name: "Usman Raza",
      role: "CS Undergrad, NUST",
      city: "Islamabad",
      rating: 5,
      quote:
        "The 20,000mAh 100W power bank keeps my MacBook Pro running smoothly through unexpected power cuts.",
    },
    {
      id: "test_4",
      name: "Zainab Khan",
      role: "Content Strategist",
      city: "Rawalpindi",
      rating: 4,
      quote:
        "Love the silent wireless mouse and sage laptop sleeve. Everything matches my aesthetic without breaking the bank.",
    },
    {
      id: "test_5",
      name: "Bilal Ahmed",
      role: "3D & Unreal Artist",
      city: "Faisalabad",
      rating: 5,
      quote:
        "The CryoSeal cooling pad dropped my Legion's GPU temps by almost 9°C in summer. Worth every rupee.",
    },
  ],
  footerTagline:
    "Thoughtfully engineered laptop accessories and desk setup gear, curated for Pakistan's remote workers, students, and creators.",
  footerCopyright: "© 2026 DeskCraft PK. All rights reserved.",
};

export const SEED_ORDERS: Order[] = [
  {
    id: "DC-260142",
    customerName: "Saad Mahmood",
    phone: "03014455667",
    email: "saad.mahmood@example.com",
    city: "Lahore",
    address: "House 24-B, Block K, Gulberg III, Lahore",
    notes: "Please call before rider arrives.",
    paymentMethod: "cod",
    items: [
      {
        productId: "prod_01",
        name: "AeroLift Pro Swivel Aluminum Stand",
        slug: "aerolift-pro-swivel-aluminum-stand",
        image:
          "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80",
        price: 5499,
        quantity: 1,
        selectedColor: "Space Gray",
      },
      {
        productId: "prod_19",
        name: "Nordic Merino Wool Felt Desk Mat",
        slug: "nordic-merino-wool-felt-desk-mat",
        image:
          "https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=900&q=80",
        price: 3299,
        quantity: 1,
        selectedColor: "Charcoal",
      },
    ],
    subtotal: 8798,
    discount: 500,
    couponCode: "SETUP500",
    deliveryFee: 0,
    total: 8298,
    status: "Delivered",
    createdAt: "2026-12-02T10:30:00.000Z",
  },
  {
    id: "DC-260198",
    customerName: "Hira Nawaz",
    phone: "03339876543",
    email: "hira.nawaz@example.com",
    city: "Islamabad",
    address: "Flat 7, Street 12, F-10/2, Islamabad",
    paymentMethod: "cod",
    items: [
      {
        productId: "prod_13",
        name: "VoltCore 100W GaN 3-Port Fast Charger",
        slug: "voltcore-100w-gan-3-port-fast-charger",
        image:
          "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80",
        price: 7999,
        quantity: 1,
        selectedColor: "Matte Black",
      },
    ],
    subtotal: 7999,
    discount: 0,
    deliveryFee: 0,
    total: 7999,
    status: "Shipped",
    createdAt: "2026-12-09T14:15:00.000Z",
  },
  {
    id: "DC-260211",
    customerName: "Danish Qureshi",
    phone: "03217788990",
    email: "danish.q@example.com",
    city: "Karachi",
    address: "Apt 402, Clifton Block 4, Karachi",
    paymentMethod: "cod",
    items: [
      {
        productId: "prod_07",
        name: "LinkDock 9-in-1 4K60Hz USB-C Hub",
        slug: "linkdock-9-in-1-4k60hz-usb-c-hub",
        image:
          "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=80",
        price: 6999,
        quantity: 1,
      },
    ],
    subtotal: 6999,
    discount: 700,
    couponCode: "WELCOME10",
    deliveryFee: 0,
    total: 6299,
    status: "Pending",
    createdAt: "2026-12-11T09:05:00.000Z",
  },
];

