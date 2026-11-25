import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-noto)", "sans-serif"],
        serif: ["var(--font-serif)", "serif"],
        pen: ["var(--font-nanum-pen)", "cursive"],
      },
      colors: {
        cabin: { 950: "#100d0c", 900: "#1b1512", 800: "#2a1e18" },
        "cozy-cream": "#F7F0E4",
        "milky-beige": "#E9DAC4",
        "butter-yellow": "#F4D68A",
        "mocha-brown": "#66503F",
        "deep-forest": "#29473D",
        "night-cocoa": "#29231F",
        "sage-mint": "#B9D3BA",
        "dusty-rose": "#E8C4C2",
        "soft-apricot": "#EDB58A",
      },
      keyframes: {
        indeterminate: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(300%)" },
        },
      },
      animation: {
        "soft-pulse": "pulse 3s ease-in-out infinite",
        indeterminate: "indeterminate 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
