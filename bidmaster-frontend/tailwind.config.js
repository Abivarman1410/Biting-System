/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: "#1d4ed8",
        secondary: "#9333ea",
        accent: "#f59e0b",
        dark: "#0f172a",
        darker: "#020617",
      },
    },
  },
  plugins: [],
}
