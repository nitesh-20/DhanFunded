import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#2563EB",
          deep: "#1D4ED8",
          electric: "#3B82F6",
          cyan: "#38BDF8",
          light: "#DBEAFE",
          ice: "#EFF6FF",
          navy: "#0B1220",
          navySoft: "#111C33",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
