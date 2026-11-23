import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-noto)", "sans-serif"], serif: ["var(--font-serif)", "serif"] },
      colors: { cabin: { 950: "#100d0c", 900: "#1b1512", 800: "#2a1e18" } },
      animation: { "soft-pulse": "pulse 3s ease-in-out infinite" },
    },
  },
  plugins: [],
} satisfies Config;
