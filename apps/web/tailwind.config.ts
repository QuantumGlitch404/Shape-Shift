import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#080B09",
        foreground: "#F2F4F0",
        surface: "#101411",
        "surface-hover": "#151C17",
        "surface-border": "#25302A",
        emerald: {
          400: "#34D399",
          500: "#10B981",
          600: "#059669",
        },
        "text-primary": "#F2F4F0",
        "text-secondary": "#A9B5AD",
        "text-tertiary": "#738078"
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
        display: ["var(--font-geist-sans)", "sans-serif"],
      },
      boxShadow: {
        none: "none",
      }
    },
  },
  plugins: [],
};
export default config;
