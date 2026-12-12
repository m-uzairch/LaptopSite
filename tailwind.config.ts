import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        surface: "var(--surface)",
        foreground: "var(--foreground)",
        muted: "var(--muted)",
        border: "var(--border)",
        primary: {
          DEFAULT: "#4F46E5",
          hover: "#4338CA",
          foreground: "#FFFFFF",
        },
        pastel: {
          lavender: "#D9D2FF",
          mint: "#CDEFE3",
          peach: "#FFDCC8",
          sky: "#CFE6FF",
        },
      },
      fontFamily: {
        sans: ["var(--font-poppins)", "sans-serif"],
      },
      borderRadius: {
        card: "1.25rem",
        "card-lg": "1.5rem",
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(17, 17, 17, 0.06), 0 2px 8px -2px rgba(17, 17, 17, 0.04)",
        "soft-lg":
          "0 14px 36px -6px rgba(17, 17, 17, 0.12), 0 6px 16px -4px rgba(17, 17, 17, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;

