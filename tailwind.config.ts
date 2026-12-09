import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#070b14",
        midnight: "#0b1222",
        ivory: "#f8f5ef",
        gold: {
          DEFAULT: "#d4af37",
          light: "#f3e5ab",
          dim: "#9a7b2c",
        },
        champagne: "#f3e5ab",
        cyan: {
          live: "#00e5ff",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #d4af37 0%, #f3e5ab 50%, #b8860b 100%)",
        "obsidian-radial": "radial-gradient(ellipse at top, #111b33 0%, #0b1222 45%, #070b14 100%)",
      },
      boxShadow: {
        "gold-glow": "0 0 32px -6px rgba(212, 175, 55, 0.35)",
        "cyan-glow": "0 0 22px -4px rgba(0, 229, 255, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
