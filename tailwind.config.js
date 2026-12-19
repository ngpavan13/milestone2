/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        fridge: { DEFAULT: "#EAF1EF", deep: "#DCE7E4" },
        ink: { DEFAULT: "#12302C", soft: "#4A6661" },
        line: "#C5D3CF",
        leaf: "#2F7D5B",
        sun: "#B87912",
        stamp: "#B3322A",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        stamp: ["var(--font-stamp)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
