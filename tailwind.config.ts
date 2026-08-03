import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#0051D3",
          navy: "#08275B",
          gold: "#B59410",
          black: "#151610",
          paper: "#F2EDDE",
          ice: "#FBF8EF",
        },
      },
      fontFamily: {
        sans: ["var(--font-jura)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        matchday: "8px 8px 0 rgba(181, 148, 16, 0.95)",
        "hard-blue": "6px 6px 0 #0051D3",
        "hard-gold": "6px 6px 0 #B59410",
      },
    },
  },
  plugins: [],
};

export default config;
