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
          blue: "#0758d8",
          navy: "#061a3a",
          black: "#07090d",
          ice: "#eef5ff",
        },
      },
      boxShadow: {
        matchday: "0 22px 60px rgba(7, 88, 216, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
