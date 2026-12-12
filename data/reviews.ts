import { Review } from "@/types";
import { SEED_PRODUCTS } from "./products";

const AUTHORS = [
  { author: "Hamza Tariq", city: "Lahore" },
  { author: "Ayesha Siddiqui", city: "Karachi" },
  { author: "Usman Raza", city: "Islamabad" },
  { author: "Zainab Khan", city: "Rawalpindi" },
  { author: "Bilal Ahmed", city: "Faisalabad" },
  { author: "Mariam Fatima", city: "Lahore" },
  { author: "Talha Farooq", city: "Multan" },
  { author: "Sana Javed", city: "Karachi" },
];

const SNIPPETS = [
  {
    title: "Rock-solid build quality",
    comment:
      "Arrived in 2 days via COD in neat packaging. Feels sturdy on the desk and completely matches the photos.",
    rating: 5,
  },
  {
    title: "Great daily upgrade for work",
    comment:
      "Using this every day with my laptop setup. Noticeably better comfort and clean cable management.",
    rating: 5,
  },
  {
    title: "Worth every rupee",
    comment:
      "Compared several local options before ordering here—finish and durability are clearly a step above.",
    rating: 4,
  },
];

export const SEED_REVIEWS: Review[] = SEED_PRODUCTS.flatMap((product, pIdx) => {
  return [0, 1].map((offset) => {
    const person = AUTHORS[(pIdx + offset * 3) % AUTHORS.length];
    const snippet = SNIPPETS[(pIdx + offset) % SNIPPETS.length];
    return {
      id: `rev_${product.id}_${offset + 1}`,
      productId: product.id,
      author: person.author,
      city: person.city,
      rating: snippet.rating,
      title: snippet.title,
      comment: `${snippet.comment} (${product.name})`,
      verified: true,
      createdAt: new Date(
        Date.UTC(2026, 10, 5 + ((pIdx + offset) % 24))
      ).toISOString(),
    };
  });
});

