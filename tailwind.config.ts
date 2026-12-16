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
        obsidian: "#FFF2F5", // Soft Rose Blush Pink canvas
        midnight: "#FFE4EB", // Warm Petal Pink surface
        ivory: "#FFFFFF",    // Pure Crisp White
        wine: "#3B0714",     // Deep Crimson-Burgundy Ink
        gold: {
          DEFAULT: "#BE123C", // Royal Crimson Red
          light: "#FB7185",   // Soft Rose Accent
          dim: "#881337",     // Deep Velvet Red
        },
        champagne: "#9F1239", // Rich Crimson Rose
        cyan: {
          live: "#E11D48",    // Vibrant Ruby Red indicator
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gold-gradient":
          "linear-gradient(135deg, #FB7185 0%, #E11D48 45%, #BE123C 100%)",
        "obsidian-radial":
          "radial-gradient(ellipse at top, #FFFFFF 0%, #FFE4EC 55%, #FFF2F5 100%)",
      },
      boxShadow: {
        "gold-glow": "0 12px 32px -8px rgba(190, 18, 60, 0.28)",
        "cyan-glow": "0 8px 24px -6px rgba(225, 29, 72, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
