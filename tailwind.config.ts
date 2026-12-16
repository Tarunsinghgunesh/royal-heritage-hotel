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
        obsidian: "#0B0D12",
        charcoal: "#161922",
        charcoalBorder: "#242936",
        midnight: "#161922",
        ivory: "#FAF6EE",
        crimson: {
          DEFAULT: "#9E1B32",
          vibrant: "#E11D48",
          dark: "#6F1122",
        },
        gold: {
          DEFAULT: "#C6A65A",
          light: "#EAD9A6",
          dim: "#8F7434",
          amber: "#F59E0B",
        },
        champagne: "#EAD9A6",
        cyan: {
          live: "#38BDF8",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gold-gradient":
          "linear-gradient(135deg, #F59E0B 0%, #C6A65A 52%, #B45309 100%)",
        "crimson-gradient":
          "linear-gradient(135deg, #9E1B32 0%, #B91C1C 45%, #7F1D1D 100%)",
        "obsidian-radial":
          "radial-gradient(ellipse at top, #161922 0%, #0B0D12 65%, #07080B 100%)",
      },
      boxShadow: {
        "gold-glow": "0 12px 32px -8px rgba(198, 166, 90, 0.34)",
        "crimson-glow": "0 16px 40px -10px rgba(158, 27, 50, 0.38)",
        "amber-glow": "0 10px 28px -6px rgba(245, 158, 11, 0.42)",
        "cyan-glow": "0 8px 24px -6px rgba(56, 189, 248, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
