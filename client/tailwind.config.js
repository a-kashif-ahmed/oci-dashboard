/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
  console: {
    bg: "#0B0909",
    panel: "#2E4540",
    border: "#3F5A54",
    accent: "#B5B9F0",
    cyan: "#408175",
    text: "#EEEEEE",
  },
},
      fontFamily: {
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },
    },
  },
  plugins: [],
}
