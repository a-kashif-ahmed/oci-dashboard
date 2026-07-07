/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
  console: {
    bg: "#F5F5F5",
    panel: "#393E46",
    border: "#4B525C",
    accent: "#00ADB5",
    cyan: "#00ADB5",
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
