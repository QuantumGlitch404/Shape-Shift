/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        text: {
          primary: "#dae6d8",
          secondary: "#a3b59a",
          tertiary: "#758a6a",
        },
      },
    },
  },
  plugins: [],
}
