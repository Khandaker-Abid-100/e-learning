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
        navy: "#071828",
        navy2: "#0d2d48",
        accent: "#7ec8e3",
        accent2: "#52a8c8",
      },
    },
  },
  plugins: [],
};

export default config;
