/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#080B09",
        surface: "#101411",
        "surface-hover": "#151C17",
        "surface-border": "#25302A",
        emerald: {
          400: "#34D399",
          500: "#10B981",
          600: "#059669",
        },
        text: {
          primary: "#F2F4F0",
          secondary: "#A9B5AD",
          tertiary: "#738078",
        },
      },
      fontFamily: {
        sans: ["Geist", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
}
