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
        // Authentic Humane Society & Animal Welfare palette
        // Forest Pine / Cypress (Earthy, trusted, life, medical care)
        brand: {
          50: "#f1f8f5",
          100: "#dceee6",
          200: "#bdddcF",
          300: "#93c5b1",
          400: "#65a78d",
          500: "#3d856d",
          600: "#2d6a54", // Primary Trusted Animal Welfare Green
          700: "#245443",
          800: "#1d4336",
          900: "#17362c",
          950: "#0c1f19",
        },
        // Warm Terracotta / Amber (Companion warmth, caring)
        warm: {
          50: "#fffaf5",
          100: "#fdf2e9",
          200: "#f9e0cc",
          300: "#f3c7a5",
          400: "#e99e69",
          500: "#dd7736", // Warm Companion Accent
          600: "#c75c24",
          700: "#a2431b",
          800: "#81371b",
          900: "#693019",
          950: "#39160a",
        },
      },
      boxShadow: {
        soft: "0 12px 32px -4px rgba(28, 25, 23, 0.08)",
        warm: "0 10px 25px -3px rgba(221, 119, 54, 0.15)",
        card: "0 2px 8px rgba(28, 25, 23, 0.04), 0 1px 2px rgba(28, 25, 23, 0.02)",
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "'Segoe UI'",
          "Roboto",
          "'Helvetica Neue'",
          "Arial",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
