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
        background: "#000000",
        foreground: "#ffffff",
        surface: "#0A0A0A",
        "surface-hover": "#121212",
        "surface-border": "#1A1A1A",
        emerald: {
          400: "#34D399",
          500: "#10B981",
          600: "#059669",
        },
        "text-primary": "#FFFFFF",
        "text-secondary": "#A3A3A3",
        "text-tertiary": "#525252"
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      boxShadow: {
        none: "none",
      }
    },
  },
  plugins: [],
};
export default config;
