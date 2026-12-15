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
        obsidian: "#0C1220",
        midnight: "#121B2F",
        ivory: "#F8F5EF",
        gold: {
          DEFAULT: "#C6A65A",
          light: "#EAD9A6",
          dim: "#8F7434",
        },
        champagne: "#EAD9A6",
        cyan: {
          live: "#00e5ff",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #C6A65A 0%, #EAD9A6 52%, #A6863E 100%)",
        "obsidian-radial": "radial-gradient(ellipse at top, #18233C 0%, #0C1220 55%, #080D18 100%)",
      },
      boxShadow: {
        "gold-glow": "0 0 32px -6px rgba(198, 166, 90, 0.38)",
        "cyan-glow": "0 0 22px -4px rgba(0, 229, 255, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
